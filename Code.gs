const TIME_ZONE = 'America/Detroit';
const SLOT_MS = 15 * 60 * 1000;          // 15 minutes
const LEAD_MS = 8 * 60 * 60 * 1000;      // 8 hours' notice
const WINDOW_MS = 14 * 24 * 60 * 60 * 1000; // 14 days ahead  
  
function doGet(){
  //Fetch the calendar
  const calendar = CalendarApp.getCalendarsByName('ESG Rental Duty')[0];
  //Right now
  const now = new Date();
  //Booking window
  const shifts = calendar.getEvents(now, new Date(now.getTime() + WINDOW_MS));
  //No booking any earlier than whatever lead is set
  const earliest = now.getTime() + LEAD_MS;

  const slots = [];
  for (const shift of shifts){
    const shiftEnd = shift.getEndTime().getTime();
    let t = shift.getStartTime().getTime();
    while (t+ SLOT_MS <= shiftEnd){
      if(t>= earliest){
        slots.push(new Date (t));
      }
      t += SLOT_MS;
    }
  }
  
  let output = 'Open slots: ' + slots.length + '<br>';
  //Loop over shifts and add them
  for(const slot of slots){
    output += Utilities.formatDate(slot, TIME_ZONE, 'EEE MMM d, h:mm a') + '<br>';
    //const start = Utilities.formatDate(shift.getStartTime(), 'America/Detroit', 'EEE MMM d, h:mm a');
    //const end = Utilities.formatDate(shift.getEndTime(), 'America/Detroit', 'h:mm a');
    //output += start + ' to ' + end + '<br>';
  }
  return HtmlService.createHtmlOutput(output);
}
