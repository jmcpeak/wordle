'use client';

import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { TEST_PAGES } from '@/test/testPages';

const LIST_SX = { mt: 3, p: 0, listStyle: 'none' } as const;
const PATH_SX = { fontFamily: 'monospace', color: 'text.secondary' } as const;

export default function TestPageList() {
  return (
    <Stack component="ul" spacing={2} sx={LIST_SX} aria-label="Test pages">
      {TEST_PAGES.map(({ href, title, description }) => (
        <Card component="li" key={href} variant="outlined">
          <CardActionArea
            component={Link}
            href={href}
            prefetch={false}
            aria-labelledby={`${href}-title`}
            aria-describedby={`${href}-description`}
          >
            <CardContent>
              <Typography id={`${href}-title`} variant="h6" component="h2">
                {title}
              </Typography>
              <Typography variant="body2" sx={PATH_SX} gutterBottom>
                {href}
              </Typography>
              <Typography id={`${href}-description`} variant="body2">
                {description}
              </Typography>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </Stack>
  );
}
