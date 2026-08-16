import uuid
from copy import deepcopy

_sessions = {}


def create_session():
    session_id = str(uuid.uuid4())
    _sessions[session_id] = {
        "history": [],
        "pending_action": None,
        "last_context": {},
        "language": "en",
    }
    return session_id


def get_session(session_id):
    if not session_id or session_id not in _sessions:
        return None
    return _sessions[session_id]


def ensure_session(session_id):
    if session_id and session_id in _sessions:
        return session_id
    return create_session()


def append_message(session_id, sender, text):
    session = get_session(session_id)
    if not session:
        return
    session["history"].append({"sender": sender, "text": text})
    if len(session["history"]) > 20:
        session["history"] = session["history"][-20:]


def set_pending_action(session_id, action):
    session = get_session(session_id)
    if session:
        session["pending_action"] = action
        session["last_context"]["pending_action"] = action


def clear_pending_action(session_id):
    session = get_session(session_id)
    if session:
        session["pending_action"] = None
        session["last_context"].pop("pending_action", None)


def get_pending_action(session_id):
    session = get_session(session_id)
    if not session:
        return None
    return session.get("pending_action") or session["last_context"].get("pending_action")


def set_context(session_id, key, value):
    session = get_session(session_id)
    if session:
        session["last_context"][key] = value


def get_context(session_id):
    session = get_session(session_id)
    return deepcopy(session["last_context"]) if session else {}


def get_history(session_id):
    session = get_session(session_id)
    return deepcopy(session["history"]) if session else []


def reset_sessions():
    _sessions.clear()
