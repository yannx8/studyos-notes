---
type: lecture
---
# Normalization

Normalization removes the redundancy of a database. Redundancy causes update anomalies, insertion anomalies and deletion anomalies.
A functional dependency says that the value of an attribute determines the value of another attribute.
A table is in first normal form when every attribute holds an atomic value.
A table is in second normal form when it is in first normal form and no attribute depends on a part of the primary key.
A table is in third normal form when it is in second normal form and no non-key attribute depends on another non-key attribute.
The Boyce-Codd normal form is stronger than the third normal form: every determinant must be a candidate key.
- To normalize a table, find the functional dependencies first.
- Then decompose the table without losing information.
A decomposition is lossless when the natural join of the new tables gives back the original table.
