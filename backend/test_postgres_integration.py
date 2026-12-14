"""Real PostgreSQL smoke test, run only by the dedicated CI job.

The regular suite remains fast and uses isolated SQLite files. This test proves
the production database adapter against an ephemeral PostgreSQL service without
ever connecting to a user's database.
"""

import os
import unittest


POSTGRES_URL = os.getenv('PLANIFY_POSTGRES_INTEGRATION_URL', '')
if POSTGRES_URL:
    # Set this before importing the Flask app because schema setup runs during
    # application import.
    os.environ['PLANIFY_DATABASE_URL'] = POSTGRES_URL

from backend import app as planify


@unittest.skipUnless(POSTGRES_URL, 'PostgreSQL integration URL is not configured')
class PostgresProductionPathTests(unittest.TestCase):
    def setUp(self):
        planify.app.config['TESTING'] = True
        self._reset_public_schema()
        planify.create_tables()
        self.client = planify.app.test_client()

    def tearDown(self):
        self._reset_public_schema()

    @staticmethod
    def _reset_public_schema():
        conn = planify.get_db()
        try:
            conn.execute('DROP SCHEMA IF EXISTS public CASCADE')
            conn.execute('CREATE SCHEMA public')
            conn.commit()
        finally:
            conn.close()

    def test_student_planning_lifecycle_works_on_postgres(self):
        health = self.client.get('/health')
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.get_json()['database'], 'ok')

        self.assertEqual(self.client.post('/register', json={
            'name': 'Postgres Student',
            'email': 'postgres.student@example.com',
            'password': 'StrongPass1!',
            'education_level': 'B.Tech CSE',
        }).status_code, 201)
        login = self.client.post('/login', json={
            'email': 'postgres.student@example.com', 'password': 'StrongPass1!',
        })
        self.assertEqual(login.status_code, 200)
        headers = {'Authorization': f"Bearer {login.get_json()['token']}"}

        self.assertEqual(self.client.post('/save-subjects', headers=headers, json={'subjects': [{
            'name': 'Physics',
            'difficulty': 'Medium',
            'examDate': '2030-01-01',
            'topics': [{'name': 'Optics'}, {'name': 'Current Electricity'}],
        }]}).status_code, 200)

        generated = self.client.post('/generate-plan', headers=headers, json={'sleepHours': 8})
        self.assertEqual(generated.status_code, 200)
        schedule = generated.get_json()['schedule']
        tasks = [
            task for day in schedule['week'] for phase in day['phases'] for task in phase['tasks']
        ]
        self.assertGreater(len(tasks), 1)

        first_task = tasks[0]
        completed = self.client.post('/toggle-task', headers=headers, json={
            'taskId': first_task['id'], 'completed': True,
        })
        self.assertEqual(completed.status_code, 200)
        self.assertTrue(completed.get_json()['completedTasks'][first_task['id']])

        movable_task = next(task for task in tasks[1:] if not task.get('isCritical'))
        moved = self.client.post('/skip-task', headers=headers, json={
            'taskId': movable_task['id'], 'sleepHours': 8,
        })
        self.assertEqual(moved.status_code, 200)
        moved_data = moved.get_json()
        self.assertEqual(moved_data['rescheduledTask']['taskId'], movable_task['id'])
        self.assertIn('toDate', moved_data['rescheduledTask'])

        active = self.client.get('/get-active-schedule/postgres.student@example.com', headers=headers)
        self.assertEqual(active.status_code, 200)
        self.assertTrue(active.get_json()['completedTasks'][first_task['id']])


if __name__ == '__main__':
    unittest.main()
