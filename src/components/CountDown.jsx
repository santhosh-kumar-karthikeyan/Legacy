import React, { useState, useEffect } from "react";

const CountdownTimer = ({ targetDate }) => {
  const [timeRemaining, setTimeRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeRemaining = () => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeRemaining({ days, hours, minutes, seconds });
    };

    // Calculate immediately
    calculateTimeRemaining();

    // Set up interval to update every second
    const interval = setInterval(calculateTimeRemaining, 1000);

    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div className="grid grid-flow-col gap-5 text-center auto-cols-max justify-center dark:text-slate-100">
      <div className="flex flex-col">
        <span className="countdown font-mono text-5xl">
          <span
            style={{ "--value": timeRemaining.days }}
            aria-live="polite"
            aria-label={`${timeRemaining.days} days`}>
            {timeRemaining.days}
          </span>
        </span>
        days
      </div>
      <div className="flex flex-col">
        <span className="countdown font-mono text-5xl">
          <span
            style={{ "--value": timeRemaining.hours }}
            aria-live="polite"
            aria-label={`${timeRemaining.hours} hours`}>
            {timeRemaining.hours}
          </span>
        </span>
        hours
      </div>
      <div className="flex flex-col">
        <span className="countdown font-mono text-5xl">
          <span
            style={{ "--value": timeRemaining.minutes }}
            aria-live="polite"
            aria-label={`${timeRemaining.minutes} minutes`}>
            {timeRemaining.minutes}
          </span>
        </span>
        min
      </div>
      <div className="flex flex-col">
        <span className="countdown font-mono text-5xl">
          <span
            style={{ "--value": timeRemaining.seconds }}
            aria-live="polite"
            aria-label={`${timeRemaining.seconds} seconds`}>
            {timeRemaining.seconds}
          </span>
        </span>
        sec
      </div>
    </div>
  );
};

export default CountdownTimer;
