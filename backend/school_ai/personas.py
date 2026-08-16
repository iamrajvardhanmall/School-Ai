from school_ai.i18n import translate

PERSONAS = {
    "student": {
        "name": "Academic Assistant",
        "emoji": "🎓",
        "tone_prefix": {
            "en": "Hey there! ",
            "hi": "नमस्ते! ",
        },
    },
    "parent": {
        "name": "Parent Support Assistant",
        "emoji": "💙",
        "tone_prefix": {
            "en": "Of course, happy to help. ",
            "hi": "ज़रूर, मैं मदद के लिए यहाँ हूँ। ",
        },
    },
    "teacher": {
        "name": "Teaching Assistant",
        "emoji": "📋",
        "tone_prefix": {
            "en": "Certainly. ",
            "hi": "निश्चित रूप से। ",
        },
    },
    "principal": {
        "name": "Management Assistant",
        "emoji": "📊",
        "tone_prefix": {
            "en": "Here is the update. ",
            "hi": "यह रही जानकारी। ",
        },
    },
}


def apply_persona(role, language, reply):
    persona = PERSONAS.get(role, PERSONAS["student"])
    prefix = persona["tone_prefix"].get(language) or persona["tone_prefix"].get("en", "")
    if reply.startswith(prefix.strip()):
        return reply
    return f"{prefix}{reply}"


def greeting(role, language):
    base = translate("greeting", language)
    persona = PERSONAS.get(role, PERSONAS["student"])
    return f"{persona['emoji']} {base}"
