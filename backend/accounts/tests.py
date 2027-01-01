"""
API tests for sign up, sign in, sign out and the setup answers.
Run them with:  python manage.py test
"""

from django.core.cache import cache
from unittest import mock

from rest_framework.throttling import ScopedRateThrottle
from rest_framework.test import APIClient, APITestCase

from .models import User

PASSWORD = 'SkatingGo2027!'


class AuthTestCase(APITestCase):
    def setUp(self):
        cache.clear()  # resets the sign-in rate limit between tests
        # enforce_csrf_checks makes the test client behave like a real browser
        self.client = APIClient(enforce_csrf_checks=True)

    def csrf(self):
        self.client.get('/api/auth/csrf')
        return {'HTTP_X_CSRFTOKEN': self.client.cookies['csrftoken'].value}

    def register(self, **changes):
        body = {'username': 'AyoSkates', 'email': 'ayo@example.com', 'password': PASSWORD, **changes}
        return self.client.post('/api/auth/register', body, format='json', **self.csrf())

    def login(self, login='ayo@example.com', password=PASSWORD, remember=False):
        body = {'login': login, 'password': password, 'remember': remember}
        return self.client.post('/api/auth/login', body, format='json', **self.csrf())


class RegisterTests(AuthTestCase):
    def test_creates_the_account_and_signs_in(self):
        response = self.register()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['username'], 'AyoSkates')
        self.assertEqual(response.data['handle'], 'ayoskates')
        self.assertFalse(response.data['setupComplete'])
        self.assertNotIn('password', response.data)

        me = self.client.get('/api/auth/me')
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data['email'], 'ayo@example.com')

    def test_password_is_hashed(self):
        self.register()
        user = User.objects.get()
        self.assertNotEqual(user.password, PASSWORD)
        self.assertTrue(user.check_password(PASSWORD))

    def test_needs_a_csrf_token(self):
        body = {'username': 'ayo', 'email': 'ayo@example.com', 'password': PASSWORD}
        response = self.client.post('/api/auth/register', body, format='json')
        self.assertEqual(response.status_code, 403)
        self.assertEqual(User.objects.count(), 0)

    def test_rejects_weak_passwords(self):
        cases = {
            'Short1!a': '10 characters',
            'nosymbolhere1A': 'a symbol',
            'NOLOWERCASE1!': 'a lowercase letter',
            'nouppercase1!x': 'an uppercase letter',
            'NoNumberHere!': 'a number',
        }
        for password, expected in cases.items():
            with self.subTest(password=password):
                response = self.register(password=password)
                self.assertEqual(response.status_code, 400)
                self.assertIn(expected, ' '.join(response.data['password']))
        self.assertEqual(User.objects.count(), 0)

    def test_username_and_email_must_be_unique_in_any_case(self):
        self.register()
        self.client.post('/api/auth/logout', **self.csrf())

        response = self.register(username='AYOSKATES', email='other@example.com')
        self.assertEqual(response.status_code, 400)
        self.assertIn('username', response.data)

        response = self.register(username='someone', email='AYO@example.com')
        self.assertEqual(response.status_code, 400)
        self.assertIn('email', response.data)

    def test_handles_are_unique(self):
        self.register(username='ayo', email='a@example.com')
        self.client.post('/api/auth/logout', **self.csrf())
        response = self.register(username='a.y.o', email='b@example.com')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['handle'], 'a.y.o')
        self.client.post('/api/auth/logout', **self.csrf())
        response = self.register(username='AYO ', email='c@example.com')
        self.assertEqual(response.status_code, 400)  # same username as the first one

    def test_rejects_bad_usernames_and_emails(self):
        self.assertEqual(self.register(username='Ayo Skates').status_code, 400)
        self.assertEqual(self.register(username='<script>').status_code, 400)
        self.assertEqual(self.register(email='not-an-email').status_code, 400)


class LoginTests(AuthTestCase):
    def setUp(self):
        super().setUp()
        self.register()
        self.client.post('/api/auth/logout', **self.csrf())

    def test_signs_in_with_email_or_username_in_any_case(self):
        for login in ['ayo@example.com', 'AYO@EXAMPLE.COM', 'AyoSkates', 'ayo skates']:
            with self.subTest(login=login):
                response = self.login(login=login)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.data['username'], 'AyoSkates')
                self.client.post('/api/auth/logout', **self.csrf())

    def test_wrong_details_give_the_same_message(self):
        wrong_password = self.login(password='Wrong2027!xx')
        no_such_user = self.login(login='nobody@example.com')
        self.assertEqual(wrong_password.status_code, 400)
        self.assertEqual(wrong_password.data, no_such_user.data)
        self.assertEqual(self.client.get('/api/auth/me').status_code, 403)

    def test_remember_me_sets_how_long_the_session_lasts(self):
        self.login(remember=False)
        self.assertEqual(self.client.cookies['sessionid']['max-age'], '')  # ends with the browser
        self.client.post('/api/auth/logout', **self.csrf())

        self.login(remember=True)
        self.assertEqual(int(self.client.cookies['sessionid']['max-age']), 60 * 60 * 24 * 30)

    def test_session_cookie_is_http_only(self):
        self.login()
        self.assertTrue(self.client.cookies['sessionid']['httponly'])

    def test_logout_ends_the_session(self):
        self.login()
        self.assertEqual(self.client.get('/api/auth/me').status_code, 200)
        self.client.post('/api/auth/logout', **self.csrf())
        self.assertEqual(self.client.get('/api/auth/me').status_code, 403)

    @mock.patch.object(ScopedRateThrottle, 'THROTTLE_RATES', {'auth': '3/minute'})
    def test_too_many_attempts_are_slowed_down(self):
        cache.clear()
        codes = [self.login(password='Wrong2027!xx').status_code for _ in range(4)]
        self.assertEqual(codes, [400, 400, 400, 429])
        cache.clear()


class MeTests(AuthTestCase):
    def setUp(self):
        super().setUp()
        self.register()

    def patch(self, body):
        return self.client.patch('/api/auth/me', body, format='json', **self.csrf())

    def test_signed_out_users_get_403(self):
        self.client.post('/api/auth/logout', **self.csrf())
        self.assertEqual(self.client.get('/api/auth/me').status_code, 403)
        self.assertEqual(self.patch({'level': 'expert'}).status_code, 403)

    def test_saves_the_setup_answers(self):
        response = self.patch({
            'who': 'returning',
            'level': 'intermediate',
            'handle': '@Ayo_Skates',
            'displayName': 'Ayo',
            'tricks': {'Ollie': 'landed', 'Kickflip': 'learning'},
            'setupComplete': True,
        })
        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data['handle'], 'ayo_skates')
        self.assertEqual(response.data['tricks'], {'Kickflip': 'learning', 'Ollie': 'landed'})
        self.assertTrue(response.data['setupComplete'])

        me = self.client.get('/api/auth/me').data
        self.assertEqual(me['level'], 'intermediate')
        self.assertEqual(me['displayName'], 'Ayo')

    def test_sending_tricks_again_replaces_them(self):
        self.patch({'tricks': {'Ollie': 'landed', 'Manual': 'learning'}})
        response = self.patch({'tricks': {'Ollie': 'learning'}})
        self.assertEqual(response.data['tricks'], {'Ollie': 'learning'})

    def test_rejects_bad_values(self):
        self.assertEqual(self.patch({'level': 'god-tier'}).status_code, 400)
        self.assertEqual(self.patch({'tricks': {'Ollie': 'mastered'}}).status_code, 400)
        self.assertEqual(self.patch({'handle': 'no spaces allowed'}).status_code, 400)

    def test_handle_taken_by_someone_else(self):
        self.client.post('/api/auth/logout', **self.csrf())
        self.register(username='other', email='other@example.com')
        response = self.patch({'handle': 'ayoskates'})
        self.assertEqual(response.status_code, 400)
        self.assertIn('handle', response.data)

    def test_cannot_change_username_or_email_here(self):
        self.patch({'username': 'hacker', 'email': 'hacker@example.com'})
        me = self.client.get('/api/auth/me').data
        self.assertEqual(me['username'], 'AyoSkates')
        self.assertEqual(me['email'], 'ayo@example.com')

    def test_patch_needs_a_csrf_token(self):
        response = self.client.patch('/api/auth/me', {'level': 'expert'}, format='json')
        self.assertEqual(response.status_code, 403)
