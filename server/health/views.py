from django.shortcuts import render
from django.http import JsonResponse

from rest_framework.decorators import api_view
from rest_framework.response import Response

def home(request):
    return JsonResponse({"message": "Bienvenue sur l'API e-commerce", "version": "1.0"})

@api_view(['GET'])
def health_check(request):
    return Response({"status": "ok"})
