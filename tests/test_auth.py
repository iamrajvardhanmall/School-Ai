import unittest
from school_ai.mock_api import authenticate_user


class TestAuthentication(unittest.TestCase):

    def test_student_login_valid(self):
        success, user, error = authenticate_user("101001", "student", "student123")
        self.assertTrue(success)
        self.assertEqual(user["name"], "Rahul Sharma")
        self.assertEqual(user["role"], "student")

    def test_parent_login_valid(self):
        success, user, error = authenticate_user("101001P", "parent", "parent123")
        self.assertTrue(success)
        self.assertEqual(user["name"], "Neha Sharma")
        self.assertEqual(user["role"], "parent")
        self.assertEqual(user["child"]["name"], "Rahul Sharma")

    def test_parent_login_lowercase_p_normalized(self):
        success, user, error = authenticate_user("101001p", "parent", "parent123")
        self.assertTrue(success)
        self.assertEqual(user["name"], "Neha Sharma")

    def test_teacher_login_valid(self):
        success, user, error = authenticate_user("50001", "teacher", "teacher123")
        self.assertTrue(success)
        self.assertEqual(user["name"], "Ananya Verma")
        self.assertEqual(user["role"], "teacher")

    def test_principal_login_valid(self):
        success, user, error = authenticate_user("1001", "principal", "admin123")
        self.assertTrue(success)
        self.assertEqual(user["name"], "Mr. Rao")
        self.assertEqual(user["role"], "principal")

    def test_master_demo_password(self):
        # Universal demo password 'school123' works for any role
        success, user, error = authenticate_user("101001", "student", "school123")
        self.assertTrue(success)
        self.assertEqual(user["name"], "Rahul Sharma")

    def test_incorrect_password(self):
        success, user, error = authenticate_user("101001", "student", "wrongpassword")
        self.assertFalse(success)
        self.assertIn("Incorrect password", error)

    def test_missing_password(self):
        success, user, error = authenticate_user("101001", "student", "")
        self.assertFalse(success)
        self.assertIn("Password is required", error)

    def test_invalid_id_formats(self):
        # 5 digits for student (expects 6)
        success, user, error = authenticate_user("12345", "student", "student123")
        self.assertFalse(success)
        self.assertTrue("Invalid ID format" in error or "does not match" in error)

        # 4 digits for teacher (expects 5)
        success, user, error = authenticate_user("1234", "teacher", "teacher123")
        self.assertFalse(success)

        # Non-existent ID
        success, user, error = authenticate_user("999999", "student", "student123")
        self.assertFalse(success)
        self.assertIn("No student found", error)

    def test_role_mismatch(self):
        # Attempting to use principal ID (4 digits) under student tab
        success, user, error = authenticate_user("1001", "student", "admin123")
        self.assertFalse(success)
        self.assertIn("does not match", error)


if __name__ == "__main__":
    unittest.main()
