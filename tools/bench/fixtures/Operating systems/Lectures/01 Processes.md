---
type: lecture
---
# Processes

A process is a program in execution. The operating system keeps a process control block for each process.
The process control block stores the process state, the program counter, the registers and the memory limits.
A process can be new, ready, running, waiting or terminated.
The scheduler chooses which ready process gets the processor next.
A context switch saves the state of the running process and loads the state of the next process.
Context switching is pure overhead, because the system does no useful work while it switches.
- A process has its own address space.
- A thread shares the address space of its process.
- Creating a thread is cheaper than creating a process.
The parent process creates a child process with the fork system call.
The child process is a copy of the parent process, then it can call exec to run another program.
A zombie process has terminated, but its parent has not read its exit status yet.
