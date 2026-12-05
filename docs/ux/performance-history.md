# Performance regression history

Reference baseline: performance-baseline.md

## 6.4e.3a — Collection session preservation

Date: 4 December 2026

Source commit: 70a76b1 (modified working tree).

### Production assets

| Metric       | Baseline KiB | Current KiB |
| ------------ | -----------: | ----------: |
| Raw total    |       630.37 |      633.66 |
| JavaScript   |       324.71 |      327.69 |
| CSS          |        16.64 |       16.95 |
| Fonts        |       261.97 |      261.97 |
| Gzip total   |       374.42 |      375.49 |
| Brotli total |       359.74 |      360.69 |

### Loading performance

| Metric         | Median ms | Min ms | Max ms |
| -------------- | --------: | -----: | -----: |
| DOM ready      |      53.1 |     50 |   82.1 |
| Page load      |      53.2 |     50 |   82.2 |
| FCP            |       164 |    152 |    256 |
| Font readiness |     148.8 |  140.9 |  231.8 |

Resource transfer: 275995 bytes.

### Collection performance

| NPCs | Generate ms | Re-roll ms | Elements | Heap MiB |
| ---: | ----------: | ---------: | -------: | -------: |
|    1 |        32.2 |       32.1 |      131 |     4.18 |
|   10 |        31.9 |       32.0 |      626 |     4.09 |
|   50 |        32.2 |       28.8 |     2826 |    10.34 |
|  100 |        33.1 |       22.4 |     5576 |    17.03 |

Maximum generation sample: 50.9 ms.
Maximum re-roll sample: 32.3 ms.

### Outcome

Accepted against the performance baseline.

- Production asset growth is approximately 0.52%.
- Interaction performance remains consistent
  across tested collection sizes.
- DOM element counts remain unchanged.
- Increased heap usage at 100 NPCs warrants
  monitoring but not immediate optimisation.
- Synchronous session saving is retained.
- No additional performance optimisation required.

Measurements are synthetic and subject to runtime
variability. Restoring a populated collection and
real-device storage performance were not separately
benchmarked.

## 6.4e.3c.4b — Final PWA performance verification

Date: 5 December 2026

Source commit: 61210a2 (clean working tree).
Production deployment: main@61210a2.

Environment: Chromium 159.0.8154.6, Node 24.22.2,
Linux x64, AMD EPYC 9V74, two logical CPUs,
1440x900 viewport, seed 604, five samples.

### Production Lighthouse

| Metric                   | Original | Current |
| ------------------------ | -------: | ------: |
| Performance              |       98 |      97 |
| Accessibility            |      100 |     100 |
| Best Practices           |      100 |     100 |
| SEO                      |      100 |     100 |
| PWA                      |      100 |     100 |
| First Contentful Paint   |    1.4 s |   1.4 s |
| Largest Contentful Paint |    2.3 s |   2.3 s |
| Speed Index              |    1.5 s |   1.6 s |
| Time to Interactive      |    2.3 s |   2.4 s |
| Total Blocking Time      |    60 ms |   70 ms |
| Cumulative Layout Shift  |    0.004 |   0.004 |
| Total deployment time    |     58 s |    62 s |

Current build time: 63 seconds.

### Production assets

| Metric       | Previous KiB | Current KiB |
| ------------ | -----------: | ----------: |
| Raw total    |       633.66 |      644.34 |
| JavaScript   |       327.69 |      335.55 |
| CSS          |        16.95 |       19.76 |
| Fonts        |       261.97 |      261.97 |
| Gzip total   |       375.49 |      377.35 |
| Brotli total |       360.69 |      362.39 |

Raw production assets increased by 1.69%
since the previous benchmark and 2.22%
since the original baseline.

### Loading performance

| Metric         | Median ms | Min ms | Max ms |
| -------------- | --------: | -----: | -----: |
| DOM ready      |      84.2 |   76.1 |   91.9 |
| Page load      |      84.2 |   76.1 |   91.9 |
| FCP            |       212 |    200 |    232 |
| Font readiness |     188.1 |  177.3 |  198.8 |

Resource transfer: 277619 bytes.

### Collection performance

| NPCs | Generate ms | Re-roll ms | Elements | Heap MiB |
| ---: | ----------: | ---------: | -------: | -------: |
|    1 |        32.0 |       32.1 |      145 |     3.00 |
|   10 |        32.2 |       32.1 |      641 |     6.22 |
|   50 |        32.4 |       17.6 |     2841 |    11.38 |
|  100 |        29.0 |       28.4 |     5591 |    18.89 |

Maximum generation sample: 85.7 ms.
Maximum re-roll sample: 49.6 ms.

### Outcome

Accepted against the established performance
baseline and investigation thresholds.

- Durable backup, recovery, diagnostics and conflict
  management have not introduced material measured
  interaction regressions.
- All measured interactions remain below 100 ms.
- DOM growth remains linear with a small fixed
  increase in application-level elements.
- Production FCP, LCP and layout shift are unchanged.
- Heap usage at 100 NPCs has increased by 1.86 MiB
  since the previous benchmark.
- Retain synchronous collection persistence.
- No additional performance optimisation required.
- Retain milestone-based performance monitoring.

### Limitations

Local measurements remain synthetic and
environment-dependent.

Service workers and animations are excluded
from local interaction measurements.

Populated collection restoration and real-device
storage performance are not separately benchmarked.

Heap samples do not establish retained memory
consumption or the presence of memory leaks.

Production Lighthouse results are synthetic
measurements rather than field Core Web Vitals.

### Verification baseline

- 293 unit tests.
- 46 Chromium browser tests.
- 20 PWA lifecycle tests.
- 359 functional tests in total.
- 60 repeated PWA lifecycle test executions.
- Offline acceptance completed on iPad and iPhone.

PWA development is accepted for closure.
