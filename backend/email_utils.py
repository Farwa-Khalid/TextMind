import os
from dotenv import load_dotenv
load_dotenv()

import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

GMAIL_USER = os.getenv("GMAIL_USER")
GMAIL_APP_PASSWORD = os.getenv("GMAIL_APP_PASSWORD")
FROM_NAME = os.getenv("FROM_NAME", "TextMind")


def send_password_reset_email(to_email: str, reset_link: str):
    if not GMAIL_USER or not GMAIL_APP_PASSWORD:
        raise RuntimeError(
            "GMAIL_USER or GMAIL_APP_PASSWORD missing from .env — cannot send email."
        )

    subject = "Reset your TextMind password"

    html_body = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; color: #111827;">
      <h2 style="color: #4f46e5; margin: 0 0 16px;">Reset your password</h2>
      <p style="font-size: 15px; line-height: 1.6; color: #374151;">
        We received a request to reset your TextMind password. Click the button below to choose a new one.
      </p>
      <a href="{reset_link}"
         style="display: inline-block; margin: 24px 0; padding: 12px 24px; background: #4f46e5; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px;">
        Reset Password
      </a>
      <p style="font-size: 13px; color: #6b7280; line-height: 1.6;">
        This link expires in <strong>1 hour</strong>. If you didn't request a password reset, you can safely ignore this email.
      </p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
      <p style="font-size: 12px; color: #9ca3af; word-break: break-all;">
        Button not working? Copy this URL into your browser:<br/>
        {reset_link}
      </p>
      <p style="font-size: 12px; color: #9ca3af; margin-top: 16px;">
        — The {FROM_NAME} Team
      </p>
    </div>
    """

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{FROM_NAME} <{GMAIL_USER}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(GMAIL_USER, GMAIL_APP_PASSWORD)
        server.sendmail(GMAIL_USER, to_email, msg.as_string())


def send_contact_message(to_email: str, from_name: str, from_email: str, message_body: str):
    """
    Sends a contact-form submission to the site owner.
    Sets Reply-To so replying goes directly to the sender.
    """
    if not GMAIL_USER or not GMAIL_APP_PASSWORD:
        raise RuntimeError("GMAIL_USER or GMAIL_APP_PASSWORD missing from .env")

    subject = f"TextMind Contact: message from {from_name}"

    text_body = (
        f"New Contact Message\n"
        f"===================\n\n"
        f"From: {from_name} <{from_email}>\n\n"
        f"{message_body}\n\n"
        f"---\n"
        f"Reply directly to this email to respond to {from_name}."
    )

    html_body = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 24px; color: #111827;">
      <h2 style="color: #4f46e5; margin-top: 0;">New Contact Message</h2>
      <p style="font-size: 15px; color: #374151;">
        <strong>From:</strong> {from_name} &lt;{from_email}&gt;
      </p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
      <p style="white-space: pre-wrap; line-height: 1.6; font-size: 15px;">{message_body}</p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0 16px;" />
      <p style="font-size: 12px; color: #9ca3af;">
        Reply directly to this email to respond to {from_name}.
      </p>
    </div>
    """

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{FROM_NAME} <{GMAIL_USER}>"
    msg["To"] = to_email
    msg["Reply-To"] = f"{from_name} <{from_email}>"

    msg.attach(MIMEText(text_body, "plain"))
    msg.attach(MIMEText(html_body, "html"))

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(GMAIL_USER, GMAIL_APP_PASSWORD)
        server.sendmail(GMAIL_USER, to_email, msg.as_string())