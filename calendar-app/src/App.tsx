import { useState } from "react";
import { Box, Button, Heading } from "@chakra-ui/react";

type Holiday = {
   date: string; 
   localName: string
   };

export default function App() {
  const [data, setData] = useState<Holiday[] | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("https://date.nager.at/api/v3/publicholidays/2025/AT");
      const json: Holiday[] = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxW="xl" mx="auto" p={6}>
      <Heading size="md" textAlign="center" mb={4}>
        Fridager i 2025
      </Heading>

      <Button onClick={fetchData} loading={loading}>
        Hent fridager
      </Button>

      {data && (
        <Box as="ul" mt={4} pl={4}>
          {data.map((h) => (
            <Box as="li" key={h.date}>
              <strong>{h.date}</strong> — {h.localName}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

