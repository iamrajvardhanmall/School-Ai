import unittest
from school_ai.assistant import process_request
from school_ai.mock_api import get_user, reset_store


class TestAssistant(unittest.TestCase):

    def setUp(self):
        reset_store()

    def test_student_attendance_query_own(self):
        response = process_request({
            "role": "student",
            "user_id": 1,
            "message": "What is my attendance?"
        })
        self.assertIn("attendance", response["reply"].lower())
        self.assertEqual(response["action"], "attendance_lookup")

    def test_student_cannot_access_other_student_attendance(self):
        # Rahul (id: 1) tries to check Priya's attendance
        response = process_request({
            "role": "student",
            "user_id": 1,
            "message": "What is Priya's attendance?"
        })
        self.assertIn("Access Denied", response["reply"])
        self.assertEqual(response["action"], "denied")

    def test_student_cannot_access_school_analytics(self):
        response = process_request({
            "role": "student",
            "user_id": 1,
            "message": "What is the overall school attendance?"
        })
        self.assertIn("Access Denied", response["reply"])
        self.assertEqual(response["action"], "denied")

    def test_student_cannot_mark_attendance(self):
        response = process_request({
            "role": "student",
            "user_id": 1,
            "message": "Mark Rahul absent today."
        })
        self.assertIn("Access Denied", response["reply"])
        self.assertEqual(response["action"], "denied")

    def test_parent_child_attendance_query(self):
        response = process_request({
            "role": "parent",
            "user_id": 2,
            "message": "How much attendance does my child have?"
        })
        self.assertTrue("Rahul" in response["reply"] or "attendance" in response["reply"].lower())
        self.assertEqual(response["action"], "attendance_lookup")

    def test_parent_cannot_access_other_child_attendance(self):
        # Neha (parent of Rahul) tries to check Arjun's attendance
        response = process_request({
            "role": "parent",
            "user_id": 2,
            "message": "What is Arjun's attendance?"
        })
        self.assertIn("Access Denied", response["reply"])
        self.assertEqual(response["action"], "denied")

    def test_teacher_ananya_teaches_classes_1_3_5(self):
        # Ananya Verma (teacher id: 3) teaches Class 1 (Rahul), Class 3 (Priya), Class 5 (Aanya)
        # 1. Mark Rahul (Class 1) -> Success
        resp1 = process_request({
            "role": "teacher",
            "user_id": 3,
            "message": "Mark Rahul absent today."
        })
        self.assertEqual(resp1["action"], "mark_attendance")

        # 2. Mark Priya (Class 3) -> Success
        resp2 = process_request({
            "role": "teacher",
            "user_id": 3,
            "message": "Mark Priya present today."
        })
        self.assertEqual(resp2["action"], "mark_attendance")

        # 3. Mark Aanya (Class 5) -> Success
        resp3 = process_request({
            "role": "teacher",
            "user_id": 3,
            "message": "Mark Aanya present today."
        })
        self.assertEqual(resp3["action"], "mark_attendance")

    def test_teacher_ananya_cannot_mark_classes_2_4_6(self):
        # Ananya does NOT teach Class 2 (Arjun), Class 4 (Rohan), Class 6 (Kabir)
        resp_arjun = process_request({
            "role": "teacher",
            "user_id": 3,
            "message": "Mark Arjun absent today."
        })
        self.assertIn("Access Denied", resp_arjun["reply"])
        self.assertEqual(resp_arjun["action"], "denied")

        resp_rohan = process_request({
            "role": "teacher",
            "user_id": 3,
            "message": "Mark Rohan absent today."
        })
        self.assertIn("Access Denied", resp_rohan["reply"])
        self.assertEqual(resp_rohan["action"], "denied")

    def test_teacher_vijay_teaches_classes_2_4_6(self):
        # Vijay Kumar (teacher id: 9) teaches Class 2 (Arjun), Class 4 (Rohan), Class 6 (Kabir)
        resp_arjun = process_request({
            "role": "teacher",
            "user_id": 9,
            "message": "Mark Arjun present today."
        })
        self.assertEqual(resp_arjun["action"], "mark_attendance")

        resp_rohan = process_request({
            "role": "teacher",
            "user_id": 9,
            "message": "Mark Rohan present today."
        })
        self.assertEqual(resp_rohan["action"], "mark_attendance")

        resp_kabir = process_request({
            "role": "teacher",
            "user_id": 9,
            "message": "Mark Kabir present today."
        })
        self.assertEqual(resp_kabir["action"], "mark_attendance")

    def test_teacher_vijay_cannot_mark_classes_1_3_5(self):
        # Vijay cannot mark Rahul (Class 1) or Priya (Class 3)
        resp_rahul = process_request({
            "role": "teacher",
            "user_id": 9,
            "message": "Mark Rahul absent today."
        })
        self.assertIn("Access Denied", resp_rahul["reply"])
        self.assertEqual(resp_rahul["action"], "denied")

    def test_principal_can_view_school_analytics(self):
        response = process_request({
            "role": "principal",
            "user_id": 4,
            "message": "What is the overall school attendance?"
        })
        self.assertEqual(response["action"], "school_analytics")

    def test_teacher_mark_by_student_id(self):
        # Vijay Kumar (id: 9) marks Arjun (102006) present
        resp = process_request({
            "role": "teacher",
            "user_id": 9,
            "message": "Mark 102006 present today."
        })
        self.assertEqual(resp["action"], "mark_attendance")
        self.assertIn("Arjun", resp["reply"])

        # Ananya (id: 3) marks Rahul (101001) absent
        resp2 = process_request({
            "role": "teacher",
            "user_id": 3,
            "message": "Mark student 101001 absent today"
        })
        self.assertEqual(resp2["action"], "mark_attendance")
        self.assertIn("Rahul", resp2["reply"])

    def test_teacher_mark_with_adsent_typo(self):
        # Vijay Kumar marks Rohan adsent
        resp = process_request({
            "role": "teacher",
            "user_id": 9,
            "message": "Mark 104010 adsent today"
        })
        self.assertEqual(resp["action"], "mark_attendance")
        self.assertIn("absent", resp["reply"].lower())

    def test_teacher_mark_template_clarification(self):
        # Teacher clicks template chip directly
        resp = process_request({
            "role": "teacher",
            "user_id": 9,
            "message": "Mark student_name/student_id present today"
        })
        self.assertEqual(resp["action"], "clarify")
        self.assertIn("specify a valid student", resp["reply"].lower())


if __name__ == "__main__":
    unittest.main()
