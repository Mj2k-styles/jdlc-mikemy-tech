"""API des évaluations Mikemy Tech : enregistre les résultats et les expose à l'animateur."""
import json, os, re, secrets, sqlite3, time
from collections import defaultdict, deque
from contextlib import closing

from fastapi import FastAPI, Header, HTTPException, Request
from pydantic import BaseModel, Field, field_validator

DB = os.environ.get("DB_PATH", "/data/evaluations.db")
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "")
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


def db():
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    return con


with closing(db()) as con:
    con.execute("""CREATE TABLE IF NOT EXISTS resultats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL DEFAULT (datetime('now')),
        evaluation TEXT NOT NULL, nom TEXT NOT NULL, email TEXT NOT NULL,
        note REAL NOT NULL, points REAL NOT NULL, total REAL NOT NULL,
        duree_s INTEGER NOT NULL, details TEXT NOT NULL, ip TEXT)""")
    con.commit()


class Detail(BaseModel):
    q: int = Field(ge=1, le=200)
    type: str = Field(pattern="^(qcm|code)$")
    points: float = Field(ge=0, le=10)
    reponse: int | str | None = None

    @field_validator("reponse")
    @classmethod
    def borne(cls, v):
        return v[:4000] if isinstance(v, str) else v


class Resultat(BaseModel):
    evaluation: str = Field(max_length=60)
    nom: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=120)
    note: float = Field(ge=0, le=20)
    points: float = Field(ge=0, le=1000)
    total: float = Field(gt=0, le=1000)
    duree_s: int = Field(ge=0, le=86400)
    details: list[Detail] = Field(max_length=200)

    @field_validator("email")
    @classmethod
    def email_ok(cls, v):
        v = v.strip().lower()
        if not EMAIL_RE.match(v):
            raise ValueError("email invalide")
        return v


# Limite simple : 15 envois par heure et par adresse IP
_envois = defaultdict(deque)


def ip_client(req: Request) -> str:
    return (req.headers.get("x-forwarded-for", "").split(",")[0].strip() or (req.client.host if req.client else "?"))


@app.get("/api/eval/sante")
def sante():
    return {"ok": True}


@app.post("/api/eval/resultats", status_code=201)
def enregistrer(r: Resultat, req: Request):
    ip = ip_client(req)
    now = time.time()
    q = _envois[ip]
    while q and now - q[0] > 3600:
        q.popleft()
    if len(q) >= 15:
        raise HTTPException(429, "Trop d'envois, réessaie plus tard.")
    q.append(now)
    with closing(db()) as con:
        cur = con.execute(
            "INSERT INTO resultats (evaluation, nom, email, note, points, total, duree_s, details, ip) VALUES (?,?,?,?,?,?,?,?,?)",
            (r.evaluation, r.nom.strip(), r.email, r.note, r.points, r.total, r.duree_s,
             json.dumps([d.model_dump() for d in r.details], ensure_ascii=False), ip))
        con.commit()
        return {"id": cur.lastrowid}


@app.get("/api/eval/resultats")
def lister(authorization: str = Header(default="")):
    if not ADMIN_TOKEN or not secrets.compare_digest(authorization, f"Bearer {ADMIN_TOKEN}"):
        raise HTTPException(401, "Non autorisé")
    with closing(db()) as con:
        rows = con.execute("SELECT id, date, evaluation, nom, email, note, points, total, duree_s, details FROM resultats ORDER BY id DESC").fetchall()
    return {"resultats": [{**dict(row), "details": json.loads(row["details"])} for row in rows]}
