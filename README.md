# ESG Rentals

ESG Rentals is the University of Michigan Engineering Student Government’s appointment page for its [Calculator & iClicker Rental Program](https://esg.engin.umich.edu/device-rental-program). Students can book a 15-minute pickup or return appointment for a graphing calculator, scientific calculator, or iClicker.

**[Book an appointment](https://script.google.com/a/macros/umich.edu/s/AKfycbxHWIyKBqakGQEL4JRfFDN8oCCEszR5G3E9RHPtqcvuGgyaGU6xUXU21DkMXAbWCVh9/exec) (UMich sign-in required)**
DEMO (Anyone can access): [https://script.google.com/a/macros/umich.edu/s/AKfycbwVaRzb_MmbKaWvq4Sd82h8dM6dphk2aTEx0AfC-sidVzGHvFvAwRiZvogvsyR6yg7A/exec](url)

This app schedules appointments. The program’s checkout and check-in forms remain the records of which equipment was issued or returned. Booking a pickup time does not guarantee that a device is available.

## How booking works

1. An ESG member adds a duty shift to the `ESG Rental Duty` Google Calendar. The event description identifies the member with `ESG_HOST_EMAIL: member@umich.edu`.
2. The app divides eligible shifts into 15-minute slots and removes times that overlap existing appointments.
3. Students browse available times by week. Days without availability are hidden. On mobile, each day’s times appear in a compact grid.
4. A student selects Pickup or Return, an item, a time, and enters their name and UMich email. The server handles the booking and displays a confirmation.
5. The cancellation page sends the booking’s token to `cancelBooking` and displays whether the cancellation succeeded.

## Calendars

| Calendar | Purpose |
| --- | --- |
| `ESG Rental Duty` | Editable duty shifts for ESG members. Each valid shift supplies possible appointment times. |
| `ESG Rental Bookings` | Confirmed appointments. Booked times are removed from availability. |

For example, a 2:00–4:00 PM duty shift can provide eight 15-minute slots, subject to the booking rules and existing appointments.

## Booking rules

- **Time zone:** America/Detroit (Eastern time)
- **Appointment length:** 15 minutes
- **Minimum notice:** 8 hours
- **Booking window:** 14 days ahead
- **Appointment types:** Pickup and Return
- **Items:** Graphing Calculator, Scientific Calculator, and iClicker
- **Student email:** `@umich.edu`

## Technology and setup

The project uses Google Apps Script, Apps Script HTML Service, and Google Calendar. `Code.gs` contains the server logic, `Index.html` contains the booking page, and a separate HTML template contains the cancellation page.

To set up a development copy:

1. Create calendars named exactly `ESG Rental Duty` and `ESG Rental Bookings`. The app looks them up by name.
2. Give the account running the web app permission to read duty shifts and manage booking events.
3. Set the Apps Script project time zone to **America/Detroit**.
4. Add a test duty event with `ESG_HOST_EMAIL: member@umich.edu` in its description.
5. Deploy the project as an Apps Script web app and test booking and cancellation with a separate UMich account.

## Rental program information

Students still use [Device Check OUT](https://forms.gle/3XRkym4HZ3EJiU9S9) and [Device Check IN](https://forms.gle/63a1yAdcM3AFbu1g7) to record equipment checkout and return. The [full rental policy](https://docs.google.com/document/d/1oiBwzADmAx448beo3zuU0ytQggbhnG6_B6GvZk9ORYs/edit) covers eligibility, due dates, care, returns, and responsibility for lost or damaged items. A return appointment alone does not mark equipment as returned.

Questions about rentals or extensions: **esg.rentals@umich.edu**.
