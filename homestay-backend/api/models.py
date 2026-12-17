
import os
import dj_database_url
from dotenv import load_dotenv
load_dotenv()


from django.db import models

class Profile(models.Model):
    id = models.UUIDField(primary_key=True)
    role = models.TextField()
    class Meta:
        managed = False
        db_table = "profiles"

class Listing(models.Model):
    host_id = models.UUIDField()
    title = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image_url = models.TextField()
    class Meta:
        managed = False
        db_table = "listings"

class Booking(models.Model):
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, db_column="listing_id")
    guest_id = models.UUIDField()
    stay_date = models.DateField()
    class Meta:
        managed = False
        db_table = "bookings"

class Review(models.Model):
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, db_column="listing_id")
    guest_id = models.UUIDField()
    rating = models.IntegerField()
    class Meta:
        managed = False
        db_table = "reviews"
