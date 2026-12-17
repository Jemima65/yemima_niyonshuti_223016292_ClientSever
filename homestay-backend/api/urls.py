from django.urls import path
from . import views

urlpatterns = [
    path("whoami/", views.whoami),
    path("listings/", views.listings),
    path("listings/<int:pk>/", views.listing_detail),
    path("listings/<int:pk>/reviews/", views.listing_reviews),
    path("bookings/", views.bookings),
    path("reviews/", views.reviews),
    path("analytics/average-rating/", views.average_rating),
]