# Third-party content in DetailDesk

## Anatomy images (`anat/`)
Rendered and adapted (organ selection, colours, lighting, highlight layers) from:

- **BodyParts3D**, © The Database Center for Life Science (DBCLS), licensed under CC BY 4.0.
  License: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html · Mitsuhashi et al. (2009) https://doi.org/10.1093/nar/gkn613
  Mesh packaging from https://github.com/ashemag/human-atlas (BodyParts3D 4.0 adaptation).
- **HuBMAP 3D Reference Organ Set for Female v1.5** (2023), Kristen Browne and Heidi Schlehlein, CC BY 4.0. https://doi.org/10.48539/HBM352.BTSQ.586

## 3D anatomy (`anat3d/`)
Organ meshes from the same BodyParts3D (CC BY 4.0) and HuBMAP female v1.5 (CC BY 4.0) sets, merged per organ and simplified (fewer triangles) for the iPad.

## Protein structures (`prot/`)
Coordinates from the RCSB Protein Data Bank (data released under CC0), reduced to the C-alpha backbone, bound drug, nearby residues and cofactors.
Entries: 1HWL, 1PXX, 1EQG, 1A28, 1DB1, 1M2Z, 2OAX, 1X70, 2QMJ (binding pocket only), 1BLC, 3EQM, 4HHB, 4AMJ, 3RZE, 6RZ5, 4ZUD, 4NTJ, 6CM4, 5YLU, 1ERE.
Each entry: https://www.rcsb.org/structure/<ID> · doi:10.2210/pdb<id>/pdb. Copies were taken from public GitHub mirrors of these PDB entries; GPCR and some other files had the drug removed by those mirrors, so the app says when the drug is not shown.

## Mode-of-action references
Cited (linked, not reproduced) from StatPearls (NCBI Bookshelf), LiverTox, PubMed records and DailyMed (U.S. FDA labels, public domain).

## Libraries
three.js (MIT), Leaflet (BSD-2-Clause).
