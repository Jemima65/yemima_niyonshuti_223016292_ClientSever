from datetime import date
from django.db.models import Avg
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Listing, Booking, Review
from .serializers import ListingSerializer, BookingSerializer, ReviewSerializer



def not_found(what):
    return Response({"detail": f"{what} not found."}, status=404)


@api_view(["GET"])
def whoami(request):
    if not request.user.is_authenticated:
        return Response({"detail": "Login required."}, status=401)
    return Response({"user_id": request.user.id, "role": request.user.role})


# ---------- Listings ----------
@api_view(["GET", "POST"])
def listings(request):
    if request.method == "GET":
        return Response(ListingSerializer(Listing.objects.all().order_by("id"), many=True).data)

    # POST: hosts only
    if not request.user.is_authenticated:
        return Response({"detail": "Login required."}, status=401)
    if request.user.role != "host":
        return Response({"detail": "Only hosts can create listings."}, status=403)
    ser = ListingSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=400)
    ser.save(host_id=request.user.id)
    return Response(ser.data, status=201)


@api_view(["GET", "PATCH", "DELETE"])
def listing_detail(request, pk):
    listing = Listing.objects.filter(pk=pk).first()
    if listing is None:
        return not_found("Listing")

    if request.method == "GET":
        return Response(ListingSerializer(listing).data)

    if not request.user.is_authenticated:
        return Response({"detail": "Login required."}, status=401)
    if request.user.role != "host" or str(listing.host_id) != str(request.user.id):
        return Response({"detail": "Only the host who owns this listing can change it."}, status=403)

    if request.method == "PATCH":
        ser = ListingSerializer(listing, data=request.data, partial=True)
        if not ser.is_valid():
            return Response(ser.errors, status=400)
        ser.save()
        return Response(ser.data)

    listing.delete()
    return Response(status=204)


# ---------- Bookings ----------
@api_view(["GET", "POST"])
def bookings(request):
    if not request.user.is_authenticated:
        return Response({"detail": "Login required."}, status=401)

    if request.method == "GET":
        qs = Booking.objects.filter(guest_id=request.user.id)
        return Response(BookingSerializer(qs, many=True).data)

    if request.user.role != "guest":
        return Response({"detail": "Only guests can book."}, status=403)
    ser = BookingSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=400)
    listing = ser.validated_data["listing"]
    if str(listing.host_id) == str(request.user.id):
        return Response({"detail": "You cannot book your own listing."}, status=403)
    ser.save(guest_id=request.user.id)
    return Response(ser.data, status=201)


# ---------- Reviews ----------
@api_view(["GET"])
def listing_reviews(request, pk):
    if not Listing.objects.filter(pk=pk).exists():
        return not_found("Listing")
    qs = Review.objects.filter(listing_id=pk).order_by("-id")
    return Response(ReviewSerializer(qs, many=True).data)


@api_view(["POST"])
def reviews(request):
    if not request.user.is_authenticated:
        return Response({"detail": "Login required."}, status=401)
    if request.user.role != "guest":
        return Response({"detail": "Only guests can write reviews."}, status=403)

    ser = ReviewSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=400)

    listing = ser.validated_data["listing"]
    stayed = Booking.objects.filter(
        listing=listing, guest_id=request.user.id, stay_date__lt=date.today()
    ).exists()
    if not stayed:
        return Response(
            {"detail": "You can only review a listing after you have stayed there."},
            status=403,
        )
    ser.save(guest_id=request.user.id)
    return Response(ser.data, status=201)


# ---------- Analytics ----------
@api_view(["GET"])
def average_rating(request):
    data = (
        Review.objects.values("listing_id")
        .annotate(avg_rating=Avg("rating"))
        .order_by("listing_id")
    )
    return Response(list(data))