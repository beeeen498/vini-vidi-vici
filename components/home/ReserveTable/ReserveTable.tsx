"use client";

import { useState } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { isTimeInPast, RESERVATION_TIMES } from "@/lib/reservation";
import LazyVideo from "@/components/global/LazyVideo/LazyVideo";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import styles from "./ReserveTable.module.scss";

const ReserveTable = () => {
  const hydrated = useHydrated();
  const [selectedParty, setSelectedParty] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);

  const isFormValid =
    selectedParty !== null && selectedDate !== null && selectedTime !== null;

  // today's past times can't be booked
  const isTimeDisabled = (time: string) => isTimeInPast(time, selectedDate, new Date());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setShowToast(true);

    // reset form
    setSelectedParty(null);
    setSelectedDate(null);
    setSelectedTime(null);

    // hide toast after 3 seconds
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <section id="reserve" className={styles.reservationSection}>
      {/* video */}
      <LazyVideo
        src="/videos/Reserve/date.mp4"
        className={styles.reserveVideo}
        toggleClassName={styles.videoToggle}
      />

      {/* title */}
      <h2 className={styles.sectionTitle}>Reserve Your Experience</h2>

      {/* form */}
      <form className={styles.reservationForm} onSubmit={handleSubmit}>
        {/* Party size */}
        <div className={styles.formField}>
          <label htmlFor="partySize" className={styles.formLabel}>
            Party Size
          </label>
          <select
            id="partySize"
            name="partySize"
            className={styles.formSelect}
            value={selectedParty ?? ""}
            onChange={(e) => setSelectedParty(e.target.value)}
          >
            <option value="" disabled>
              Select number of guests
            </option>
            {[...Array(8)].map((_, i) => (
              <option key={i + 1} value={(i + 1).toString()}>
                {i + 1} guest{i > 0 && "s"}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className={styles.formField}>
          <label htmlFor="reservationDate" className={styles.formLabel}>
            Date
          </label>
          <DatePicker
            id="reservationDate"
            selected={selectedDate}
            onChange={(date: Date | null) => setSelectedDate(date)}
            minDate={new Date()}
            placeholderText="Select a date"
            className={styles.formSelect}
          />
        </div>

        {/* Time */}
        <div className={styles.formField}>
          <label htmlFor="reservationTime" className={styles.formLabel}>
            Time
          </label>
          <select
            id="reservationTime"
            name="reservationTime"
            className={styles.formSelect}
            value={selectedTime ?? ""}
            onChange={(e) => setSelectedTime(e.target.value)}
          >
            <option value="" disabled>
              Select a time
            </option>
            {RESERVATION_TIMES.map((time) => (
              <option key={time} value={time} disabled={isTimeDisabled(time)}>
                {time}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.formActions}>
          <button type="submit" className={styles.submitButton} disabled={!hydrated}>
            Reserve Table
          </button>
        </div>
      </form>

      {/* toast: the status area is always on the page so screen readers
          announce the message when it appears */}
      <div role="status" className={showToast ? styles.toast : "visuallyHidden"}>
        {showToast && "Reservation confirmed! We look forward to seeing you."}
      </div>
    </section>
  );
};

export default ReserveTable;
