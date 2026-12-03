# Performance baseline

Date: 3 December 2026
Version: 0.2.0
Story: 6.4e.2

## Deployed Lighthouse results

Production commit: 0271271

| Category       | Score |
| -------------- | ----: |
| Performance    |    98 |
| Accessibility  |   100 |
| Best Practices |   100 |
| SEO            |   100 |
| PWA            |   100 |

| Metric                   | Result |
| ------------------------ | -----: |
| First Contentful Paint   |  1.4 s |
| Largest Contentful Paint |  2.3 s |
| Speed Index              |  1.5 s |
| Time to Interactive      |  2.3 s |
| Total Blocking Time      |  60 ms |
| Cumulative Layout Shift  |  0.004 |

Netlify build and deployment time: 58 seconds.

## Local production benchmark

Source commit: d01d1b0
Working tree: Modified

Measurements use Chromium, a production preview,
seeded generation, reduced motion, isolated browser
contexts and disabled service workers.

Five samples are collected per measurement.

### Production assets

| Asset      | Raw KiB | Gzip KiB | Brotli KiB |
| ---------- | ------: | -------: | ---------: |
| JavaScript |  324.71 |    90.21 |      77.82 |
| CSS        |   16.64 |     3.96 |       3.44 |
| Fonts      |  261.97 |   262.07 |     261.99 |
| Images     |   15.48 |    12.75 |      12.59 |
| Other      |   11.57 |     5.43 |       3.90 |
| Total      |  630.37 |   374.42 |     359.74 |

### Local loading

| Metric                  |       Median |
| ----------------------- | -----------: |
| DOM ready               |      65.8 ms |
| Page load               |      65.8 ms |
| Font readiness observed |     184.8 ms |
| Resource transfer       | 274890 bytes |

### Collection scalability

| NPCs | Generate ms | Re-roll ms | DOM elements | Heap MiB |
| ---: | ----------: | ---------: | -----------: | -------: |
|    1 |        32.0 |       31.7 |          131 |     4.00 |
|   10 |        30.5 |       25.9 |          626 |     4.85 |
|   50 |        34.5 |       28.0 |         2826 |    10.00 |
|  100 |        29.6 |       24.1 |         5576 |    13.64 |

### Repeatability verification

A second measurement run was conducted on the same
production build after correcting the collection
of First Contentful Paint measurements.

| Metric                       | Median | Minimum | Maximum |
| ---------------------------- | -----: | ------: | ------: |
| DOM ready (ms)               |  112.3 |    62.7 |   151.1 |
| Page load (ms)               |  112.3 |    62.8 |   151.1 |
| First Contentful Paint (ms)  |    244 |     188 |     416 |
| Font readiness observed (ms) |  228.5 |   166.3 |   466.2 |

Resource transfer remained unchanged at 274890 bytes.

| NPCs | Generate ms | Re-roll ms | DOM elements | Heap MiB |
| ---: | ----------: | ---------: | -----------: | -------: |
|    1 |        31.9 |       32.4 |          131 |     4.02 |
|   10 |        32.2 |       27.5 |          626 |     3.70 |
|   50 |        31.8 |       23.0 |         2826 |     8.63 |
|  100 |        34.3 |       29.9 |         5576 |    11.98 |

All production asset sizes and DOM element counts
were identical across both runs.

The maximum measured generation latency across
both runs was 65.7 ms, and the maximum re-roll
latency was 33.5 ms.

Loading and heap measurements exhibited runtime
variability. Interaction responsiveness remained
consistent across collection sizes.

These results support diagnostic monitoring rather
than rigid performance-based deployment gates.

## Findings

- Deployed performance meets the initial targets.
- Interaction measurements remain below 100 ms.
- No observable interaction degradation through
  collections of 100 NPCs.
- DOM growth is linear.
- Fonts dominate estimated compressed asset size.
- No immediate performance optimisation is justified.

## Limitations

- Local and deployed results represent different builds.
- Local measurements are environment-dependent.
- Synthetic interaction timing is not INP.
- Field Core Web Vitals data has not been established.
- Heap measurements do not establish retained memory
  usage or absence of memory leaks.
- Compression estimates are not measured CDN transfers.
- Animation and service worker performance are excluded
  from local interaction measurements.
    - Initial local FCP collection was unsuccessful,
      but was corrected and verified in the second run.
- Measurements demonstrate runtime variability
  even when production assets remain unchanged.

## Ongoing monitoring

Retain Netlify Lighthouse for deployment measurements.

Run the local performance benchmark after significant
architectural changes or when performance concerns arise.

Investigate material regressions before introducing
optimisation or additional architectural complexity.
