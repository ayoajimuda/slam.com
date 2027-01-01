import re

from django.contrib.auth import authenticate, password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework import serializers

from .models import TrickProgress, User


def make_handle(username):
    """Builds a free handle from the username: "Ayo Skates" → "ayoskates" (or "ayoskates2", …)."""
    base = re.sub(r'[^a-z0-9_.]', '', username.lower())[:26] or 'skater'
    base = base.ljust(3, '_')
    handle, number = base, 1
    while User.objects.filter(handle=handle).exists():
        number += 1
        handle = f'{base}{number}'
    return handle


HANDLE_PATTERN = re.compile(r'^[a-z0-9_.]{3,30}$')

class UserSerializer(serializers.ModelSerializer):
    """What the site gets back about the signed-in user. Field names match the JavaScript side."""

    handle = serializers.CharField(max_length=31, required=False)
    displayName = serializers.CharField(source='display_name', max_length=50, required=False, allow_blank=True)
    setupComplete = serializers.BooleanField(source='setup_complete', required=False)
    # {"Ollie": "landed", "Kickflip": "learning"} – the same shape as the setup draft
    tricks = serializers.DictField(
        child=serializers.ChoiceField(choices=TrickProgress.State.choices), required=False, write_only=True
    )

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'handle', 'displayName', 'who', 'level', 'setupComplete', 'tricks']
        read_only_fields = ['id', 'username', 'email']

    def to_representation(self, user):
        data = super().to_representation(user)
        data['tricks'] = {entry.trick: entry.state for entry in user.tricks.all()}
        return data

    def validate_handle(self, value):
        # Accepts "@AyoSkates" and stores "ayoskates"
        handle = value.strip().lstrip('@').lower()
        if not HANDLE_PATTERN.match(handle):
            raise serializers.ValidationError('Use 3–30 lowercase letters, numbers, dots or underscores.')
        if User.objects.filter(handle=handle).exclude(pk=self.instance.pk).exists():
            raise serializers.ValidationError('That handle is taken.')
        return handle

    def validate_tricks(self, value):
        if len(value) > 200:
            raise serializers.ValidationError('Too many tricks.')
        for name in value:
            if not name.strip() or len(name) > 60:
                raise serializers.ValidationError('Each trick name must be 1–60 characters.')
        return value

    @transaction.atomic
    def update(self, user, validated_data):
        tricks = validated_data.pop('tricks', None)
        user = super().update(user, validated_data)

        if tricks is not None:
            # Replaces the whole list, the way the setup step sends it
            user.tricks.all().delete()
            TrickProgress.objects.bulk_create(
                TrickProgress(user=user, trick=name.strip(), state=state) for name, state in tricks.items()
            )
        return user

class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=30)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_username(self, value):
        username = value.strip()
        User._meta.get_field('username').run_validators(username)
        if User.objects.filter(username__iexact=username).exists():
            raise serializers.ValidationError('That username is taken.')
        return username

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError('An account with that email already exists.')
        return email

    def validate(self, data):
        # Runs every rule in AUTH_PASSWORD_VALIDATORS, including "too similar to your username"
        candidate = User(username=data['username'], email=data['email'])
        try:
            password_validation.validate_password(data['password'], candidate)
        except DjangoValidationError as error:
            raise serializers.ValidationError({'password': list(error.messages)})
        return data

    def create(self, data):
        return User.objects.create_user(
            username=data['username'],
            email=data['email'],
            password=data['password'],
            handle=make_handle(data['username']),
        )

class LoginSerializer(serializers.Serializer):
    # The sign in form's "Email/Username" box
    login = serializers.CharField()
    password = serializers.CharField(trim_whitespace=False)
    remember = serializers.BooleanField(default=False)

    def validate(self, data):
        user = authenticate(self.context['request'], username=data['login'].strip(), password=data['password'])
        if user is None:
            # Same message either way, so nobody can find out which usernames exist
            raise serializers.ValidationError('Wrong email/username or password.')
        data['user'] = user
        return data