from django.db import models
from django.contrib.auth.models import AbstractUser, UserManager
from django.core.validators import RegexValidator
from django.db.models.functions import Lower

# Create your models here.
class SlamUserManager(UserManager):
    def get_by_natural_key(self, username):
        # Usernames are case-insensitive
        return self.get(username__iexact=username)
        
class User(AbstractUser):
    """SLAM.COM account. Built on Django's own user with the answers from the setup as add-ons"""

    class Who(models.TextChoices):
        SELF = 'self', 'Just me'
        RETURNING = 'returning', 'Returning / adult'
        KID = 'kid', 'For a kid'
        
    class Level(models.TextChoices):
        NEVER = 'never', 'Never skated'
        BEGINNER = 'beginner', 'Beginner'
        INTERMEDIATE = 'intermediate', 'Intermediate'
        ADVANCED = 'advanced', 'Advanced'
        EXPERT = 'expert', 'Expert'
        
    # Letters, numbers, dots, dashes and underscores – no spaces
    username = models.CharField(
        max_length=30,
        unique=True,
        validators=[RegexValidator(r'^[\w.\-]+$', 'Usernames can only use letters, numbers, dots, dashes or underscores (no spaces).')],
        error_messages={'unique': 'That username is taken.'},
    )
        
    email = models.EmailField(unique=True, error_messages={'unique': 'An account with that email already exists.'} )

    # Public Skater Profile, stored without the @
    handle = models.CharField(
        max_length=30,
        unique=True,
        validators = [RegexValidator(r'^[a-z0-9_.]{3,30}$', 'Use 3–30 lowercase letters, numbers, dots or underscores.')],
    )
    
    display_name = models.CharField(max_length=50, blank=True)
    
    # Step 1 answers
    who = models.CharField(max_length=20, choices=Who.choices, default=Who.SELF)
    level = models.CharField(max_length=20, choices=Level.choices, default=Level.BEGINNER)
    
    # True once the user has finished step 2
    setup_complete = models.BooleanField(default=False)
    
    objects = SlamUserManager()

    class Meta:
        constraints = [
            models.UniqueConstraint(Lower('username'), name='unique_username_any_case'),
            models.UniqueConstraint(Lower('email'), name='unique_email_any_case'),
        ]

    def __str__(self):
        return self.username

class TrickProgress(models.Model):
    """One trick a user has landed or is still learning"""
    
    class State(models.TextChoices):
        LANDED = 'landed', "I've got it down"
        LEARNING = 'learning', 'Still learning'
        
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tricks')
    trick = models.CharField(max_length=60)
    state = models.CharField(max_length=10, choices=State.choices)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        constraints = [models.UniqueConstraint(fields=['user', 'trick'], name='one_entry_per_trick')]
        ordering = ['trick']
        
    def __str__(self):
        return f'{self.user} – {self.trick}: {self.state}'