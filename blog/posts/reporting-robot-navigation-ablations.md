## Match runs by scenario

Compare a baseline planner with a variant that adds a crowd-density cost. Use the same routes, crowd replays, and random seeds for both. Record timeouts and failures alongside successful runs so the evaluation covers all attempted routes.

![Autonomous mobility platform used as an example of a navigation task](../../assets/images/project1.jpg)

## Report success and time separately

Let $s_i$ be 1 when the robot reaches its goal within the deadline while respecting the collision criterion, and 0 otherwise. Across $N$ attempts, the success rate is

$$
\hat{p} = \frac{1}{N}\sum_{i=1}^{N} s_i.
$$

Report the denominator with the rate. If travel time is compared only for routes where both planners succeed, give the number of matched pairs alongside the timing result.

```python
def paired_travel_time_deltas(baseline, variant):
    """Return variant minus baseline travel time for shared successful runs."""
    matched_runs = sorted(baseline.keys() & variant.keys())
    return [variant[run] - baseline[run] for run in matched_runs]
```

Identify each run by route, crowd replay, and seed. Report collision and timeout counts alongside the success rate to show which failure modes changed.
