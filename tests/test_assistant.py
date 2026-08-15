from school_ai.assistant import process_request


def test_student_attendance_query():
    response = process_request({
        "role": "student",
        "user_id": 1,
        "message": "What is my attendance?"
    })
    assert "attendance" in response["reply"].lower()
    assert response["action"] == "attendance_lookup"


def test_parent_child_attendance_query():
    response = process_request({
        "role": "parent",
        "user_id": 2,
        "message": "How much attendance does my child have?"
    })
    assert "Rahul" in response["reply"] or "attendance" in response["reply"].lower()
    assert response["action"] == "attendance_lookup"
