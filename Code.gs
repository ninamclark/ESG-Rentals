const TIME_ZONE = 'America/Detroit';
const SLOT_MS = 15 * 60 * 1000;          // 15 minutes
const LEAD_MS = 8 * 60 * 60 * 1000;      // 8 hours' notice
const WINDOW_MS = 14 * 24 * 60 * 60 * 1000; // 14 days ahead  
const LOCATION = 'EECS 1226';
const HOSTS = ['ninclark@umich.edu', 'apryszcz@umich.edu', 'mkhoushi@umich.edu', 'rivasgg@umich.edu'];

function doGet(e) {
  if (e && e.parameter && e.parameter.cancel) {
    const cancelPage = HtmlService.createTemplateFromFile('Cancel');
    cancelPage.token = e.parameter.cancel;
    return cancelPage.evaluate()
      .setTitle('Cancel booking')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  const page = HtmlService.createTemplateFromFile('Index');
  page.today = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd');
  page.slots = getSlots_().map(function (slot) {
    return {
      value: slot.start.getTime(),
      label: formatTime_(slot.start),
      date: Utilities.formatDate(slot.start, TIME_ZONE, 'yyyy-MM-dd'),
      time: Utilities.formatDate(slot.start, TIME_ZONE, 'h:mm a')
    };
  });
  return page.evaluate()
    .setTitle('ESG Reserve')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function formatTime_(date) {
  return Utilities.formatDate(date, TIME_ZONE, 'EEE MMM d, h:mm a');
}

function getSlots_(){
  //Fetch the calendar
  const calendar = CalendarApp.getCalendarsByName('ESG Rental Duty')[0];
  //Right now
  const now = new Date();
  //End of booking window
  const windowEnd = new Date(now.getTime() + WINDOW_MS);
  //No booking any earlier than whatever lead is set
  const earliest = now.getTime() + LEAD_MS;
  //Shifts ESG members are working
  const shifts = calendar.getEvents(now, windowEnd);
  //Booked appts
  const booked = CalendarApp.getCalendarsByName('ESG Rental Bookings')[0].getEvents(now, windowEnd);

  const slots = [];
  for (const shift of shifts){
    const match = shift.getDescription().match(/ESG_HOST_EMAIL:.*?([\w.+-]+@umich\.edu)/i);
    if (!match|| !HOSTS.includes(match[1].toLowerCase())) continue;
    const shiftEnd = shift.getEndTime().getTime();
    let t = shift.getStartTime().getTime();
    while (t+ SLOT_MS <= shiftEnd){
      const taken = booked.some(function (b) {
        return b.getStartTime().getTime() < t + SLOT_MS &&  b.getEndTime().getTime() > t;
      });
      if(t>= earliest && !taken){
        slots.push({start: new Date(t), host: match[1] });
      }
      t += SLOT_MS;
    }
  }
  return slots;
}

function sendEmail_(to, subject, body) {
  try {
    MailApp.sendEmail(to, subject, body);
  } catch (err) {
    console.error('Email failed: ' + err.message);
  }
}

function submitBooking(booking){
  const name = String(booking.name).trim();
  const email = String(booking.email).trim().toLowerCase();
  if (!['Pickup', 'Return'].includes(booking.type)) throw new Error('Choose pickup or return.');
  if (!['Graphing Calculator', 'Scientific Calculator', 'iClicker'].includes(booking.item)) throw new Error('Choose an item.');
  if (!name || name.length > 100) throw new Error('Enter your name.');
  if (!/^\w[\w.+-]*@umich\.edu$/.test(email)) throw new Error('Use your umich email.');
  const signedIn = Session.getActiveUser().getEmail().toLowerCase();
  if (signedIn && signedIn !== email) throw new Error('Use the email you are signed in with.');

  //lock so 2 people cant acquire at once
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

   try {
    // Check the available slots AGAIN, now that we have the lock, .find() returns the matching slot, or undefined if there isn't one.
    const slot = getSlots_().find(function (s) {
      return s.start.getTime() === Number(booking.slot);
    });

    // Someone may have booked the time after this student loaded the page.
    if (!slot) throw new Error('That time was just taken. Refresh and pick another.');

    const id = Utilities.getUuid();
    const calendar = CalendarApp.getCalendarsByName('ESG Rental Bookings')[0];

    // This event becomes the booking record.
    const event = calendar.createEvent(
      'ESG ' + booking.type.toLowerCase() + ': ' + booking.item,
      slot.start,
      new Date(slot.start.getTime() + SLOT_MS),
      {
        description: 'Booking reference: ' + id + '\nName: ' + name + '\nEmail: ' + email,
        location: LOCATION,
        guests: slot.host + ',' + email,
        sendInvites: true
      }
    );
    const time = formatTime_(slot.start);
    const token = Utilities.getUuid();
    try {
      PropertiesService.getScriptProperties().setProperty('cancel_' + token, JSON.stringify({
        eventId: event.getId(), host: slot.host, email: email, time: time
      }));
    } catch (err) {
      event.deleteEvent();
      throw new Error('Something went wrong and nothing was booked. Please try again.');
    }

    sendEmail_(email, 'ESG booking: ' + time, booking.type + ': ' + booking.item + '\n' + time + '\n' + LOCATION +
    '\n\nCancel: ' + ScriptApp.getService().getUrl() + '?cancel=' + token);

    return 'Booked for ' + formatTime_(slot.start) + '. Check your email for the invite.';
  } finally {
    lock.releaseLock();
  }
}

function cancelBooking(token) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const property = PropertiesService.getScriptProperties();
    const saved = property.getProperty('cancel_' + token);
    if (!saved) return 'This booking is already canceled.';

    const info = JSON.parse(saved);
    const event = CalendarApp.getCalendarsByName('ESG Rental Bookings')[0].getEventById(info.eventId);
    if (event) event.deleteEvent();
    property.deleteProperty('cancel_' + token);

    sendEmail_(info.host + ',' + info.email, 'Canceled: ESG booking ' + info.time,
      'The ESG rental appointment on ' + info.time + ' was canceled.');
    return 'Canceled. Your time is open again.';
  } finally {
    lock.releaseLock();
  }
}

function countBookings() {
  const events = CalendarApp.getCalendarsByName('ESG Rental Bookings')[0]
    .getEvents(new Date('2026-01-01'), new Date('2027-09-29'));
  console.log('Bookings so far: ' + events.length);
}
