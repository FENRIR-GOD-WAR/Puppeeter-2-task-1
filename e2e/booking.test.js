const {
  gotoApp,
  selectNextDay,
  selectShowtime,
  selectFirstAvailableSeat,
  selectMultipleSeats,
  isBookButtonDisabled,
  bookSelectedSeats,
  getTicketDetails,
} = require("../lib/commands.js");

const BOOKINGS = {
  singleSeat: {
    movie: "Достать ножи",
    showtime: "15:30",
    hall: "Зал 1",
    cost: "150",
  },
  twoSeats: {
    movie: "Ведьмак",
    showtime: "17:00",
    hall: "Современный зал",
    cost: "150",
  },
  sadPath: {
    movie: "Сталкер",
    showtime: "13:00",
    hall: "ЗалЗал90",
  },
};

let page;

beforeEach(async () => {
  page = await browser.newPage();
  await page.setDefaultNavigationTimeout(60000);
  await page.setDefaultTimeout(30000);
});

afterEach(async () => {
  if (page) {
    await page.close();
  }
});

async function openShowtimeForTomorrow(page, { movie, showtime }) {
  await gotoApp(page);
  await selectNextDay(page);
  await selectShowtime(page, movie, showtime);
}

describe("Cinema ticket booking", () => {
  describe("Happy path", () => {
    test("should book a standard seat and open payment page", async () => {
      const { movie, showtime, hall, cost } = BOOKINGS.singleSeat;

      await openShowtimeForTomorrow(page, BOOKINGS.singleSeat);
      await selectFirstAvailableSeat(page, "standart");
      await bookSelectedSeats(page);

      const ticket = await getTicketDetails(page);

      expect(ticket.title).toContain(movie);
      expect(ticket.hall).toBe(hall);
      expect(ticket.start).toBe(showtime);
      expect(ticket.cost).toBe(cost);
      expect(ticket.seats).toMatch(/\d+\/\d+/);
    });

    test("should book two seats and show them on payment page", async () => {
      const { movie, showtime, hall } = BOOKINGS.twoSeats;

      await openShowtimeForTomorrow(page, BOOKINGS.twoSeats);
      await selectMultipleSeats(page, 2);
      await bookSelectedSeats(page);

      const ticket = await getTicketDetails(page);

      expect(ticket.title).toContain(movie);
      expect(ticket.hall).toBe(hall);
      expect(ticket.start).toBe(showtime);
      expect(ticket.seats).toMatch(/\d+\/\d+,\s*\d+\/\d+/);
    });
  });

  test("should keep booking button disabled without seat selection (sad path)", async () => {
    await openShowtimeForTomorrow(page, BOOKINGS.sadPath);

    const isDisabled = await isBookButtonDisabled(page);

    expect(isDisabled).toBe(true);
  });
});
