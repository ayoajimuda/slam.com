from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend
from django.db.models import Q

class UsernameOrEmailBackend(ModelBackend):
<<<<<<< HEAD
    """Signs a user in with either their username or email"""
=======
    """Signs a user in with either thir username or their email"""
>>>>>>> 16d2e5012e8c7e7333beb21b2c29274cebcb620c
    
    def authenticate(self, request, username=None, password=None, **kwargs):
        if not username or not password:
            return None
        
        User = get_user_model()
        user = User.objects.filter(Q(username__iexact=username) | Q(email__iexact=username)).first()
        
        if user is None:
            # Hash anyway so a wrong username takes as long as a wrong password
            User().set_password(password)
            return None
<<<<<<< HEAD
    
        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None
=======
        
        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None
    
>>>>>>> 16d2e5012e8c7e7333beb21b2c29274cebcb620c
