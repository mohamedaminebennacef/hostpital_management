from django.conf import settings


def send_otp_via_twilio(phone_number: str, otp: str) -> str:
    """
    Sends OTP SMS using Twilio and returns Twilio Message SID.
    Raises RuntimeError on configuration/runtime errors.
    """
    if not settings.TWILIO_ENABLED:
        raise RuntimeError("Twilio OTP is disabled. Set TWILIO_ENABLED=True.")

    if not settings.TWILIO_ACCOUNT_SID or not settings.TWILIO_FROM_NUMBER:
        raise RuntimeError("Missing Twilio settings: TWILIO_ACCOUNT_SID or TWILIO_FROM_NUMBER.")

    to_number = str(phone_number).replace(' ', '')
    from_number = str(settings.TWILIO_FROM_NUMBER).replace(' ', '')

    try:
        from twilio.rest import Client
    except Exception as exc:
        raise RuntimeError("Twilio SDK is not installed. Run: pip install twilio") from exc

    # Support both auth strategies:
    # 1) Account SID + Auth Token
    # 2) API Key SID + API Secret + Account SID
    if settings.TWILIO_API_KEY and settings.TWILIO_API_SECRET:
        client = Client(settings.TWILIO_API_KEY, settings.TWILIO_API_SECRET, settings.TWILIO_ACCOUNT_SID)
    elif settings.TWILIO_AUTH_TOKEN:
        client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
    else:
        raise RuntimeError("Missing Twilio credentials. Provide either TWILIO_AUTH_TOKEN or TWILIO_API_KEY + TWILIO_API_SECRET.")

    message = client.messages.create(
        body=f"Votre code OTP Medisync est: {otp}. Il expire dans {settings.OTP_EXPIRY_MINUTES} minutes.",
        from_=from_number,
        to=to_number,
    )

    return message.sid


def generated_history_note_2():
    return 'services history 2'


def generated_history_note_10():
    return 'services history 10'


def generated_history_note_18():
    return 'services history 18'


def generated_history_note_26():
    return 'services history 26'


def generated_history_note_34():
    return 'services history 34'


def generated_history_note_42():
    return 'services history 42'


def generated_history_note_50():
    return 'services history 50'


def generated_history_note_58():
    return 'services history 58'


def generated_history_note_505():
    return 'services history 505'
