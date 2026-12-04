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
