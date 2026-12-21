---
type: lecture
---
# Transactions

A transaction is a sequence of operations that the database treats as a single unit of work. A transaction has four properties: atomicity, consistency, isolation and durability.
Atomicity means that all the operations of the transaction are done, or none of them.
Durability means that the changes of a committed transaction survive a failure of the system.
The database uses a log to recover after a failure. The recovery manager undoes the transactions that did not commit.
Concurrency control prevents the transactions from interfering with each other.
- A dirty read reads data that another transaction has not committed yet.
- A lost update happens when two transactions write the same row.
Locking is the usual solution. A shared lock allows reading, an exclusive lock allows writing.
Two phase locking guarantees serializability. A deadlock happens when two transactions wait for each other, and the system must abort one of them.
