---
type: lecture
---
# Memory management

The operating system gives each process its own virtual address space. The memory management unit translates a virtual address to a physical address.
Paging divides the virtual memory into pages and the physical memory into frames of the same size.
The page table maps each page to a frame. A page fault happens when the process accesses a page that is not in memory.
The operating system then loads the page from the disk, updates the page table and restarts the instruction.
The translation lookaside buffer caches the recent entries of the page table, so most translations are fast.
When memory is full, a page replacement algorithm chooses the page to remove.
- First in first out removes the oldest page.
- The optimal algorithm removes the page that will not be used for the longest time.
- Least recently used approximates the optimal algorithm.
Thrashing happens when the process spends more time paging than executing.
