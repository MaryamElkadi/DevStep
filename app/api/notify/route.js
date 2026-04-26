import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const body = await req.json();
    const { studentName, subject, teacherName, parentPhone, isPresent } = body;

    if (!studentName || !parentPhone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Mock Twilio Integration
    /* 
    const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
    const client = require('twilio')(twilioAccountSid, twilioAuthToken);
    
    // For WhatsApp with Twilio:
    await client.messages.create({
        body: `نحيطكم علماً بأن الطالب ${studentName} قد ${isPresent ? 'حضر الآن' : 'تغيب عن'} حصة ${subject} مع ${teacherName} في سنتر DevStep.. نتمنى له التوفيق.`,
        from: 'whatsapp:+14155238886', // Twilio test number
        to: `whatsapp:+20${parentPhone}`
    });
    */

    // Simulated Action
    const mockMessage = `Whatsapp message sent to +20${parentPhone}: "نحيطكم علماً بأن الطالب ${studentName} قد ${isPresent ? 'حضر الآن' : 'غادر/تغيب عن'} حصة ${subject} مع ${teacherName} في سنتر DevStep.. نتمنى له التوفيق."`;
    console.log("[TWILIO MOCK]", mockMessage);

    return NextResponse.json({ 
      success: true, 
      message: 'WhatsApp notification sent successfully',
      debug: mockMessage 
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
