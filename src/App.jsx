import { useMemo, useState } from "react";

export default function App() {
  const [systems, setSystems] = useState([
    { id: 1, name: "PS A", percent: 25, active: true },
    { id: 2, name: "PS B", percent: 20, active: true },
    { id: 3, name: "PS C", percent: 15, active: true },
    { id: 4, name: "PS D", percent: 15, active: true },
    { id: 5, name: "PS E", percent: 15, active: true },
    { id: 6, name: "PS F", percent: 10, active: true },
  ]);

  // Сума введених % (тільки активні)
  const inputSum = useMemo(() => {
    return systems
      .filter((s) => s.active)
      .reduce((sum, s) => sum + s.percent, 0);
  }, [systems]);

  // Коефіцієнт нормалізації
  const coefficient = inputSum > 0 ? 100 / inputSum : 0;

  // Сума після перерахунку
  const roundedRealPercents = useMemo(() => {
    const active = systems.filter((s) => s.active);

    if (active.length === 0 || inputSum <= 0) {
      return new Map(active.map((s) => [s.id, 0]));
    }

    const raw = active.map((s) => ({
      id: s.id,
      value: s.percent * coefficient,
    }));

    const parts = raw.map((r) => {
      const floored = Math.floor(r.value);
      return { ...r, floored, frac: r.value - floored };
    });

    let total = parts.reduce((sum, r) => sum + r.floored, 0);
    let remainder = 100 - total;

    const sorted = parts.slice().sort((a, b) => b.frac - a.frac);
    const increments = new Map();

    for (let i = 0; i < remainder; i += 1) {
      const id = sorted[i % sorted.length].id;
      increments.set(id, (increments.get(id) || 0) + 1);
    }

    return new Map(
      parts.map((r) => [r.id, r.floored + (increments.get(r.id) || 0)])
    );
  }, [systems, coefficient, inputSum]);


  const calculatedSum = useMemo(() => {
    return systems
      .filter((s) => s.active)
      .reduce((sum, s) => sum + (roundedRealPercents.get(s.id) || 0), 0);
  }, [systems, roundedRealPercents]);

  const toggleActive = (id) => {
    setSystems((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    );
  };

  const changePercent = (id, value) => {
    const number = Number(value);

    if (isNaN(number) || number < 0) return;

    setSystems((prev) => {
      const next = prev.map((s) =>
        s.id === id ? { ...s, percent: number } : s
      );

      const nextSum = next
        .filter((s) => s.active)
        .reduce((sum, s) => sum + s.percent, 0);

      if (nextSum > 100) return prev;

      return next;
    });
  };

  return (
    <div
      style={{
        minHeight: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          padding: 20,
          maxWidth: 600,
          width: "100%",
          backgroundColor: "#b0b0b0",
        }}
      >
      <h2>Розподіл трафіку між ПС</h2>

      <table border="1" cellPadding="6" width="100%">
        <thead>
          <tr>
            <th>Активна</th>
            <th>ПС</th>
            <th>Введений %</th>
            <th>Реальний %</th>
          </tr>
        </thead>
        <tbody>
          {systems.map((s) => {
            const realPercent = s.active
              ? roundedRealPercents.get(s.id) || 0
              : 0;

            return (
              <tr key={s.id}>
                <td align="center">
                  <input
                    type="checkbox"
                    checked={s.active}
                    onChange={() => toggleActive(s.id)}
                  />
                </td>

                <td>{s.name}</td>

                <td>
                  <input
                    type="number"
                    value={s.percent}
                    min="0"
                    step="0.1"
                    disabled={!s.active}
                    onChange={(e) => changePercent(s.id, e.target.value)}
                    style={{ width: 80 }}
                  />
                </td>

                <td>{s.active ? `${realPercent}%` : "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div style={{ marginTop: 20 }}>
        <div>
          <b>Сума введених % (активні):</b> {inputSum.toFixed(2)}%
        </div>

        <div>
          <b>Коефіцієнт:</b> {coefficient.toFixed(4)}
        </div>

        <div>
          <b>Сума після перерахунку:</b> {calculatedSum}%
        </div>
      </div>
      </div>
    </div>
  );
}
