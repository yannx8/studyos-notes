---
type: lecture
---
# Scheduling

The scheduler decides which process runs on the processor. A good scheduling algorithm keeps the processor busy and gives a short response time.
First come first served is simple, but a long process makes the other processes wait. This is the convoy effect.
Shortest job first gives the minimum average waiting time, but the scheduler must know the burst time of each process.
Round robin gives each process a time quantum, then the process goes to the end of the ready queue.
If the time quantum is too large, round robin behaves like first come first served.
If the time quantum is too small, the context switch overhead becomes too high.
- Throughput is the number of processes completed per unit of time.
- Turnaround time is the time from submission to completion.
- Waiting time is the time spent in the ready queue.
Priority scheduling can cause starvation of a low priority process. The solution is aging: the priority of a waiting process increases with time.
