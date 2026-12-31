import re
from django.core.exceptions import ValidationError

# Validates passwords
# Same rules, in the same order, as data/passwordRequirements.js
RULES = [
    (r'[0-9]', 'a number'),
    (r'[^A-Za-z0-9\s]', 'a symbol'),
    (r'[a-z]', 'a lowercase letter'),
    (r'[A-Z]', 'an uppercase letter'),
]

class SlamPasswordValidator:
    """The site's password rules, checked again on the server so they can't be skipped."""

    def validate(self, password, user=None):
        missing = [label for pattern, label in RULES if not re.search(pattern, password)]
        if missing:
            raise ValidationError(
                'Password needs ' + ', '.join(missing) + '.',
                code='password_rules',
            )

    def get_help_text(self):
        return 'Your password needs a number, a symbol, a lowercase and an uppercase letter.'