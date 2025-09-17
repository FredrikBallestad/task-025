// src/App.tsx
import { useEffect, useState } from "react";
import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";

type Holiday = {
  date: string;        // "YYYY-MM-DD"
  localName: string;
  name: string;
};

const MONTHS = [
  "Januar","Februar","Mars","April","Mai","Juni",
  "Juli","August","September","Oktober","November","Desember"
];

const WEEKDAYS = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];
const COUNTRIES = ["NO", "AU", "DK"];

// Antall dager i måned (month = 1..12)
function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

// 0=Mandag ... 6=Søndag for første dag i måneden
function firstWeekdayIndex(year: number, month: number) {
  // JS: 0=Sun..6=Sat  ->  Mon=0..Sun=6
  const js = new Date(year, month - 1, 1).getDay();
  return (js + 6) % 7;
}

export default function App() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [country, setCountry] = useState<string>("NO");
  const [month, setMonth] = useState(now.getMonth() + 1); // 1..12
  const [data, setData] = useState<Holiday[] | null>(null);
  const [loading, setLoading] = useState(false);

  // Hent helligdager når år eller land endrer seg
  useEffect(() => {
    const fetchYear = async () => {
      try {
        setLoading(true);
        const res = await fetch(`https://date.nager.at/api/v3/publicholidays/${year}/${country}`);
        const json: Holiday[] = await res.json();
        setData(json);
      } finally {
        setLoading(false);
      }
    };
    fetchYear();
  }, [year, country]);

  // Helligdager i valgt måned
  const monthHolidays = (data ?? []).filter(
    (h) => Number(h.date.slice(5, 7)) === month
  );

  // Map dag -> helligdager (kan være flere samme dag)
  const holidayByDay = new Map<number, Holiday[]>();
  for (const h of monthHolidays) {
    const d = Number(h.date.slice(8, 10));
    const arr = holidayByDay.get(d) ?? [];
    arr.push(h);
    holidayByDay.set(d, arr);
  }

  // Grid-celler: tomme før 1., deretter 1..N
  const lead = firstWeekdayIndex(year, month);
  const totalDays = daysInMonth(year, month);
  const cells: (number | null)[] = [
    ...Array(lead).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  // Navigasjon (funksjonell oppdatering)
  const prevMonth = () => {
    setMonth((m) => {
      if (m === 1) {
        setYear((y) => y - 1);
        return 12;
      }
      return m - 1;
    });
  };

  const nextMonth = () => {
    setMonth((m) => {
      if (m === 12) {
        setYear((y) => y + 1);
        return 1;
      }
      return m + 1;
    });
  };

  const weekdayFull = (y: number, m: number, d: number) => {
    const js = new Date(y, m - 1, d).getDay(); // 0=Sun..6=Sat
    const idx = (js + 6) % 7;                  // 0=Mon..6=Sun
    return ["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"][idx];
  };

  return (
    <Box maxW={{ base: "xl", md: "2xl", lg: "3xl" }} mx="auto" p={6}>
      <Heading size="md" textAlign="center" mb={4}>
        Fridager i {year}
      </Heading>

    <Flex
      align="center"
      justify="space-between"
      gap={4}
      mb={4}
      px={2}
    >
      {/* Venstre pil */}
      <Button type="button" onClick={prevMonth} loading={loading} disabled={loading}>
      </Button>

      {/* Midtseksjon – holder alt på én linje */}
      <Flex
        align="center"
        gap={6}
        flexWrap="nowrap"
        minW={0}
      >
        <Flex align="center" gap={2} whiteSpace="nowrap">
          <Box as="span">Måned:</Box>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            disabled={loading}
          >
            {MONTHS.map((name, i) => (
              <option key={name} value={i + 1}>{name}</option>
            ))}
          </select>
        </Flex>

        <Flex align="center" gap={2} whiteSpace="nowrap">
          <Box as="span">Land:</Box>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            disabled={loading}
          >
            {COUNTRIES.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </Flex>

        <Flex align="center" gap={2} whiteSpace="nowrap">
          <Box as="span">År:</Box>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            style={{ width: 120 }}
            disabled={loading}
          />
        </Flex>
      </Flex>

      {/* Høyre pil */}
      <Button type="button" onClick={nextMonth} loading={loading} disabled={loading}>
      </Button>
    </Flex>

      {/* Ukedags-header */}
      <Box
        display="grid"
        gridTemplateColumns="repeat(7, 1fr)"
        gap={2}
        mb={2}
        textAlign="center"
        fontWeight="bold"
      >
        {WEEKDAYS.map((d) => (
          <Box key={d}>{d}</Box>
        ))}
      </Box>

      {/* Kalender-grid */}
      <Box display="grid" gridTemplateColumns="repeat(7, 1fr)" gap={2}>
        {cells.map((d, i) => {
          if (d === null) {
            return (
              <Box
                key={`lead-${i}`}
                borderWidth="1px"
                borderRadius="md"
                minH="100px"
                bg="gray.50"
              />
            );
          }

          const holidays = holidayByDay.get(d) ?? [];
          const isHoliday = holidays.length > 0;

          return (
            <Box
              key={d}
              borderWidth="1px"
              borderRadius="md"
              minH="120px"
              p={2}
              bg={isHoliday ? "red.50" : "white"}
              borderColor={isHoliday ? "red.200" : "gray.200"}
              color={isHoliday ? "red.700" : "inherit"}
            >
              <Flex justify="space-between" align="baseline">
                <Text fontWeight="bold">{d}</Text>
                <Text fontSize="xs" color="gray.500">
                  {weekdayFull(year, month, d)}
                </Text>
              </Flex>

              {isHoliday && (
                <Box mt={2} fontSize="sm">
                  {holidays.map((h) => (
                    <Box key={h.name}>
                      {h.localName} ({h.name})
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}