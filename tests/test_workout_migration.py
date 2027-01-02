"""SQLite migration and bundled catalogue checks. Run with python3 -m unittest discover -s tests."""
import json
import sqlite3
import unittest
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class WorkoutMigrationTest(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("PRAGMA foreign_keys = ON")
        self.db.executescript((ROOT / "drizzle/0000_wealthy_vance_astro.sql").read_text())
        self.db.execute("INSERT INTO measurements (type, value, measured_at, created_at) VALUES ('weight', 80, 123, 456)")
        self.db.commit()
        self.db.executescript((ROOT / "drizzle/0001_slippery_fat_cobra.sql").read_text())
        self.db.execute("INSERT INTO exercises VALUES ('e', 'Bench', 'Chest', 'Barbell', 'weight_reps', 1)")
        self.db.execute("INSERT INTO workouts VALUES ('w', 'Workout', 'active', 1, NULL, 1, 1)")
        self.db.execute("INSERT INTO workout_exercises VALUES ('we', 'w', 'e', 0, 1, 1)")

    def tearDown(self):
        self.db.close()

    def test_preserves_measurements(self):
        self.assertEqual(self.db.execute("SELECT type, value, measured_at, created_at FROM measurements").fetchall(),
                         [("weight", 80, 123, 456)])

    def test_numeric_input_migration_preserves_settings(self):
        for file in sorted((ROOT / "drizzle").glob("*.sql")):
            if "0002" <= file.name[:4] <= "0009":
                self.db.executescript(file.read_text())
        self.db.execute("INSERT INTO settings (id, weight_unit, weekly_target, prefill, haptics, updated_at) "
                        "VALUES ('preferences', 'lb', 4, 1, 0, 123)")
        self.db.executescript((ROOT / "drizzle/0010_flippant_gravity.sql").read_text())
        self.assertEqual(self.db.execute("SELECT weight_unit, weekly_target, numeric_input FROM settings").fetchone(),
                         ("lb", 4, "system"))

    def test_reduced_motion_migration_preserves_settings(self):
        for file in sorted((ROOT / "drizzle").glob("*.sql")):
            if "0002" <= file.name[:4] <= "0010":
                self.db.executescript(file.read_text())
        self.db.execute("INSERT INTO settings (id, weight_unit, weekly_target, prefill, haptics, updated_at, numeric_input) "
                        "VALUES ('preferences', 'lb', 4, 1, 0, 123, 'custom')")
        self.db.executescript((ROOT / "drizzle/0011_jittery_shard.sql").read_text())
        self.assertEqual(self.db.execute("SELECT weight_unit, numeric_input, reduced_motion FROM settings").fetchone(),
                         ("lb", "custom", 0))

    def test_handedness_migration_preserves_settings(self):
        for file in sorted((ROOT / "drizzle").glob("*.sql")):
            if "0002" <= file.name[:4] <= "0011":
                self.db.executescript(file.read_text())
        self.db.execute("INSERT INTO settings (id, weight_unit, weekly_target, prefill, haptics, updated_at, reduced_motion) "
                        "VALUES ('preferences', 'lb', 4, 1, 0, 123, 1)")
        self.db.executescript((ROOT / "drizzle/0012_windy_blade.sql").read_text())
        self.assertEqual(self.db.execute("SELECT weight_unit, reduced_motion, handedness FROM settings").fetchone(),
                         ("lb", 1, "right"))

    def test_theme_migration_preserves_settings(self):
        for file in sorted((ROOT / "drizzle").glob("*.sql")):
            if "0002" <= file.name[:4] <= "0012":
                self.db.executescript(file.read_text())
        self.db.execute("INSERT INTO settings (id, weight_unit, weekly_target, prefill, haptics, updated_at, handedness) "
                        "VALUES ('preferences', 'lb', 4, 1, 0, 123, 'left')")
        self.db.executescript((ROOT / "drizzle/0013_numerous_network.sql").read_text())
        self.assertEqual(self.db.execute("SELECT weight_unit, handedness, theme FROM settings").fetchone(),
                         ("lb", "left", "dark"))

    def test_reminder_migration_defaults_disabled_and_preserves_settings(self):
        for file in sorted((ROOT / "drizzle").glob("*.sql")):
            if "0002" <= file.name[:4] <= "0013":
                self.db.executescript(file.read_text())
        self.db.execute("INSERT INTO settings (id, weight_unit, weekly_target, prefill, haptics, updated_at) "
                        "VALUES ('preferences', 'lb', 4, 1, 0, 123)")
        self.db.executescript((ROOT / "drizzle/0014_pink_payback.sql").read_text())
        self.assertEqual(self.db.execute("SELECT weight_unit, reminders_enabled, reminder_days, reminder_minutes FROM settings").fetchone(),
                         ("lb", 0, 42, 1080))

    def test_one_active_workout(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO workouts VALUES ('w2', 'Other', 'active', 2, NULL, 2, 2)")

    def test_history_migration_preserves_existing_workout(self):
        self.db.execute("INSERT INTO sets VALUES ('s', 'we', 0, 60.5, 10, 1, 1, 1)")
        self.db.commit()
        self.db.executescript((ROOT / "drizzle/0002_curved_supreme_intelligence.sql").read_text())
        self.assertEqual(self.db.execute("SELECT id, status, deleted_at FROM workouts").fetchone(),
                         ("w", "active", None))
        self.db.execute("UPDATE workouts SET status = 'completed', ended_at = 5, deleted_at = 6 WHERE id = 'w'")
        self.assertEqual(self.db.execute("SELECT weight_kg, reps FROM sets WHERE id = 's'").fetchone(), (60.5, 10))
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_portability_migration_assigns_ids_without_changing_measurements(self):
        self.db.execute("INSERT INTO measurements (type, value, measured_at, created_at) VALUES ('waist', 32, 100, 200)")
        self.db.commit()
        self.db.executescript((ROOT / "drizzle/0002_curved_supreme_intelligence.sql").read_text())
        self.db.executescript((ROOT / "drizzle/0003_tough_boomer.sql").read_text())
        rows = self.db.execute("SELECT portable_id, type, value, measured_at, created_at FROM measurements ORDER BY id").fetchall()
        self.assertEqual([row[1:] for row in rows], [("weight", 80, 123, 456), ("waist", 32, 100, 200)])
        self.assertEqual(len({str(uuid.UUID(row[0])) for row in rows}), 2)

    def test_session_migration_preserves_standalone_measurements(self):
        for file in sorted((ROOT / "drizzle").glob("*.sql")):
            if file.name[:4] in ("0002", "0003", "0004", "0005", "0006", "0007"):
                self.db.executescript(file.read_text())
        before = self.db.execute("SELECT id, portable_id, type, value, measured_at, created_at FROM measurements").fetchall()
        self.db.executescript((ROOT / "drizzle/0008_conscious_famine.sql").read_text())
        self.assertEqual(self.db.execute("SELECT id, portable_id, type, value, measured_at, created_at FROM measurements").fetchall(), before)
        self.assertEqual(self.db.execute("SELECT session_id FROM measurements").fetchall(), [(None,)])
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_custom_types_migration_preserves_sessions_and_unique_entries(self):
        for file in sorted((ROOT / "drizzle").glob("*.sql")):
            if "0002" <= file.name[:4] <= "0008":
                self.db.executescript(file.read_text())
        self.db.execute("INSERT INTO measurement_sessions VALUES ('session', 123, 'note', 123, 123)")
        self.db.execute("INSERT INTO measurements (portable_id, session_id, type, value, measured_at, created_at) "
                        "VALUES ('entry', 'session', 'weight', 80, 123, 123)")
        self.db.commit()
        before = self.db.execute("SELECT id, portable_id, session_id, type, value FROM measurements ORDER BY id").fetchall()
        self.db.executescript((ROOT / "drizzle/0009_lumpy_morph.sql").read_text())
        self.assertEqual(self.db.execute("SELECT id, portable_id, session_id, type, value FROM measurements ORDER BY id").fetchall(), before)
        self.db.execute("INSERT INTO custom_measurement_types VALUES ('a', 'A', 'a', 'kg', 0, 1, 123, 123)")
        self.db.execute("INSERT INTO custom_measurement_types VALUES ('b', 'B', 'b', 'cm', 0, 1, 123, 123)")
        for custom_id in ('a', 'b'):
            self.db.execute("INSERT INTO measurements (session_id, custom_type_id, type, value, measured_at, created_at) "
                            "VALUES ('session', ?, 'custom', 1, 123, 123)", (custom_id,))
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO measurements (session_id, custom_type_id, type, value, measured_at, created_at) "
                            "VALUES ('session', 'a', 'custom', 2, 123, 123)")
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_set_constraints_and_foreign_keys(self):
        for entry, weight, reps, completed in [
            ("missing", 10, 5, 0), ("we", -1, 5, 0), ("we", 10, 0, 0), ("we", None, 5, 1)
        ]:
            with self.subTest(entry=entry, weight=weight, reps=reps, completed=completed):
                with self.assertRaises(sqlite3.IntegrityError):
                    self.db.execute("INSERT INTO sets VALUES ('s', ?, 0, ?, ?, ?, 1, 1)",
                                    (entry, weight, reps, completed))
        self.db.execute("INSERT INTO sets VALUES ('s', 'we', 0, 60.5, 10, 1, 1, 1)")
        self.assertEqual(self.db.execute("SELECT weight_kg, reps, completed FROM sets").fetchone(), (60.5, 10, 1))

    def test_exercise_preferences_migration_preserves_workout_references(self):
        self.db.commit()
        for migration in ["0002_curved_supreme_intelligence.sql", "0003_tough_boomer.sql",
                          "0004_short_brother_voodoo.sql"]:
            self.db.executescript((ROOT / "drizzle" / migration).read_text())
        self.assertEqual(self.db.execute("SELECT id, name, is_custom, favorite, hidden FROM exercises").fetchone(),
                         ("e", "Bench", 0, 0, 0))
        self.assertEqual(self.db.execute("SELECT exercise_id FROM workout_exercises").fetchone(), ("e",))
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_superset_migration_preserves_unpaired_entries(self):
        self.db.commit()
        for migration in ["0002_curved_supreme_intelligence.sql", "0003_tough_boomer.sql",
                          "0004_short_brother_voodoo.sql", "0005_flashy_frog_thor.sql"]:
            self.db.executescript((ROOT / "drizzle" / migration).read_text())
        self.assertEqual(self.db.execute("SELECT id, exercise_id, superset_id FROM workout_exercises").fetchone(),
                         ("we", "e", None))
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_drop_set_migration_preserves_sets_and_cascades(self):
        self.db.execute("INSERT INTO sets VALUES ('s', 'we', 0, 60, 10, 1, 1, 1)")
        self.db.commit()
        for migration in ["0002_curved_supreme_intelligence.sql", "0003_tough_boomer.sql",
                          "0004_short_brother_voodoo.sql", "0005_flashy_frog_thor.sql",
                          "0006_natural_doomsday.sql"]:
            self.db.executescript((ROOT / "drizzle" / migration).read_text())
        self.assertEqual(self.db.execute("SELECT weight_kg, parent_set_id FROM sets WHERE id = 's'").fetchone(), (60, None))
        self.db.execute("INSERT INTO sets (id, workout_exercise_id, position, weight_kg, reps, completed, created_at, updated_at, parent_set_id) VALUES ('d', 'we', 1, 40, 8, 1, 1, 1, 's')")
        self.db.execute("DELETE FROM sets WHERE id = 's'")
        self.assertEqual(self.db.execute("SELECT id FROM sets").fetchall(), [])
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_catalogue_ids_and_metadata(self):
        catalogue = json.loads((ROOT / "src/features/exercises/catalogue/starter.json").read_text())
        self.assertGreater(catalogue["version"], 0)
        ids = set()
        for exercise in catalogue["exercises"]:
            self.assertEqual(str(uuid.UUID(exercise["id"])), exercise["id"])
            self.assertNotIn(exercise["id"], ids)
            ids.add(exercise["id"])
            self.assertTrue(all(exercise[key].strip() for key in ("name", "muscle", "equipment")))
            self.assertEqual(exercise["trackingType"], "weight_reps")
        self.assertTrue(ids)


if __name__ == "__main__":
    unittest.main()
