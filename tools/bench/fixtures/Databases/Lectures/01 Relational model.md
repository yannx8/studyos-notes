---
type: lecture
---
# Relational model

A relational database stores data in tables. A table is a relation, a row is a tuple and a column is an attribute.
The primary key identifies each row of the table in a unique way. A foreign key refers to the primary key of another table.
Referential integrity means that a foreign key value must exist in the referenced table.
- A candidate key is a minimal set of attributes that identifies a row.
- A superkey is any set of attributes that contains a candidate key.
The relational algebra has the operators selection, projection, union, difference and join.
The selection operator keeps the rows that satisfy a condition. The projection operator keeps only some columns.
A natural join combines two tables on the attributes with the same name.
SQL is the standard language of relational databases. The SELECT statement reads data, the INSERT statement adds rows.
