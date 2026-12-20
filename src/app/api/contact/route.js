import nodemailer from 'nodemailer';

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return new Response(
        JSON.stringify({ error: 'All fields are required' }),
        { status: 400 }
      );
    }

    // Configure Nodemailer with Gmail
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: 'Travelrouterng@gmail.com',
      subject: `[TRAVEL ROUTER Support] ${subject}`,
      html: `
        <h2>New Support Request</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
        <hr>
        <p><small>Sent from TRAVEL ROUTER support page</small></p>
      `,
      replyTo: email,
    };

    await transporter.sendMail(mailOptions);

    // Also send confirmation to user
    const userMailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'We received your message - TRAVEL ROUTER Support',
      html: `
        <h2>Thank you for contacting TRAVEL ROUTER</h2>
        <p>Dear ${name},</p>
        <p>We have received your message regarding: <strong>${subject}</strong></p>
        <p>Our support team will review your inquiry and get back to you within 24-48 hours.</p>
        <p>In the meantime, you can check our <a href="${process.env.NEXTAUTH_URL}/legal/faq">FAQ</a> for quick answers.</p>
        <hr>
        <p><small>TRAVEL ROUTER - Your Journey, Our Expertise</small></p>
      `,
    };

    await transporter.sendMail(userMailOptions);

    return new Response(
      JSON.stringify({ success: true, message: 'Message sent successfully' }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Contact form error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to send message' }),
      { status: 500 }
    );
  }
}