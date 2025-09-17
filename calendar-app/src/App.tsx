import { useEffect, useState } from "react";
import { Box, Button, Flex, Heading } from "@chakra-ui/react";

type Holiday = {
  date: string;      
  localName: string;
  name: string;
};

const MONTHS = [
  "Januar","Februar","Mars","April","Mai","Juni",
  "Juli","August","September","Oktober","November","Desember"
];

const Countries = [
  "NO", "AU", "DK"
];

export default function App() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [country, setCountry] = useState("NO")
  const [month, setMonth] = useState(now.getMonth() + 1); 
  const [data, setData] = useState<Holiday[] | null>(null);
  const [loading, setLoading] = useState(false);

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

  const holidaysThisMonth = (data ?? []).filter(
    (h) => Number(h.date.slice(5, 7)) === month
  );

  const prevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };
  const nextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  return (
    <Box maxW="xl" mx="auto" p={6}>
      <Heading size="md" textAlign="center" mb={4}>
        Fridager i {year}
      </Heading>

      <Flex align="center" gap={3} justify="center" wrap="wrap" mb={4}>
        <Button onClick={prevMonth} loading={loading}>‹</Button>

        <Box as="label">
          <Box as="span" mr={2}>Måned:</Box>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTHS.map((name, i) => (
              <option key={name} value={i + 1}>{name}</option>
            ))}
          </select>
        </Box>

        <Box as="label">
          <Box as="span" mr={2}>Land:</Box>
          <select
            value={country}
            onChange={(e) => setCountry((e.target.value))}
          >
            {Countries.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </Box>

        <Box as="label">
          <Box as="span" mr={2}>År:</Box>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            style={{ width: 100 }}
          />
        </Box>

        <Button onClick={nextMonth} loading={loading}>›</Button>
      </Flex>

      {loading && <Box>Henter…</Box>}

      {!loading && (
        <Box as="ul" mt={3} pl={4}>
          {holidaysThisMonth.length === 0 ? (
            <Box as="li">Ingen fridager i {MONTHS[month - 1].toLowerCase()} {year}.</Box>
          ) : (
            holidaysThisMonth.map((h) => (
              <Box as="li" key={h.date}>
                <strong>{h.date}</strong> — {h.localName} ({h.name})
              </Box>
            ))
          )}
        </Box>
      )}
    </Box>
  );
}
