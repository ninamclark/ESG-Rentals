# ESG Rentals

ESG Rentals is a booking page for the University of Michigan Engineering Student Government's [Calculator & iClicker Rental Program](https://esg.engin.umich.edu/device-rental-program). Students will use one page to schedule a 15-minute **pickup or return** appointment for a graphing calculator, scientific calculator, or iClicker. The page will show times based on when an ESG member is on duty and route each confirmed booking to that member.

This app schedules appointments. The program's existing checkout and check-in forms remain the records of which equipment was issued or returned. Booking a pickup time does not guarantee that a device is available.

## Status

**Prototype in progress.** The current code reads duty shifts from Google Calendar, generates available slots, removes slots that overlap existing bookings, and displays the remaining times in a form. The form's **Review** button currently shows the student's selection; it does **not** create an appointment. `submitBooking` currently validates details but does not save a booking or send invitations.

Before students can use the site to book, the project still needs a name and email field, a confirmation step that calls `submitBooking`, a server-side availability recheck, booking event creation, invitations, and end-to-end testing.

## How it works

Two Google Calendars serve different purposes:

| Calendar | Purpose |
| --- | --- |
| `ESG Rental Duty` | ESG members' editable duty shifts. The app turns each valid shift into 15-minute appointment slots. |
| `ESG Rental Bookings` | Confirmed appointments. Events here block their corresponding slots. |

An ESG member sets availability by creating or editing an event on the duty calendar. The event description identifies the member on duty:

```text
ESG_HOST_EMAIL: member@umich.edu
```

For example, a 2:00–4:00 PM duty event produces eight 15-minute slots, provided those times meet the booking rules and have not already been booked. The intended booking flow will invite **only the student and the assigned member** to each appointment.

The current prototype uses these rules:

- **Time zone:** America/Detroit (Eastern time)
- **Appointment length:** 15 minutes
- **Minimum notice:** 8 hours
- **Booking window:** 14 days ahead
- **Appointment types:** Pickup or Return
- **Items:** Graphing Calculator, Scientific Calculator, or iClicker
- **Student email:** `@umich.edu`

## Technology

- Google Apps Script (JavaScript) for the web app and booking logic
- Apps Script HTML Service for the student-facing page
- Google Calendar for duty shifts and booking events

The current prototype consists of server-side Apps Script code and an `Index.html` page. `doGet()` renders the page with available slots; `getSlots_()` reads the calendars and filters out conflicting times.

## Set up a development copy

1. Create Google Calendars named **exactly** `ESG Rental Duty` and `ESG Rental Bookings` under the account that will run the web app. The current code looks them up by name.
2. Add a test event to `ESG Rental Duty` with a start and end time and an `ESG_HOST_EMAIL: member@umich.edu` line in its description. Edit this event in Calendar when the member's duty hours change.
3. Create an Apps Script project with the server code in `Code.gs` and the booking page in `Index.html`. Set the project time zone to **America/Detroit**.
4. Run the app with an account that can read both calendars and create events on the bookings calendar. Deploy it as an Apps Script web app for testing.
5. Test with a separate student account before sharing the link publicly. **The current prototype can display and review slots, but cannot confirm bookings yet.**

## Work remaining before launch

- Add student name and email fields, then submit the reviewed appointment to `submitBooking`.
- On the server, validate the requested slot and recheck its duty shift and booking status at submission time. Use a lock so simultaneous requests cannot claim the same slot.
- Create a private booking event containing the appointment type and item; invite the student and the member on duty. Show a clear success or failure message.
- Confirm the pickup/return location and show it on the page and in the invitation.
- Test edited shifts, overlapping bookings, invitations, missing calendars, and duplicate submissions with real accounts.
- Add a cancellation flow if students need to cancel through the site. Decide how to handle an already-booked appointment when its duty shift is changed or removed.

## Rental program information

Students still use the existing [Device Check OUT](https://forms.gle/3XRkym4HZ3EJiU9S9) and [Device Check IN](https://forms.gle/63a1yAdcM3AFbu1g7) forms for the equipment itself. The [full rental policy](https://docs.google.com/document/d/1oiBwzADmAx448beo3zuU0ytQggbhnG6_B6GvZk9ORYs/edit) covers eligibility, due dates, care, returns, and responsibility for lost or damaged items. A return appointment does not by itself mark equipment as returned; ESG must record the return.

Questions about rentals or extensions: **esg.rentals@umich.edu**.
