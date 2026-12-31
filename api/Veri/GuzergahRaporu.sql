-- Güzergâh başına ortalama teslim süresi ve gecikme sayısı.
-- Teslim edilen kargo teslim gününe, edilmeyen kargo bugüne göre gecikmiş sayılır.
WITH Kargo AS (
    SELECT
        CikisSehri,
        VarisSehri,
        TeslimUtc,
        DATEDIFF(MINUTE, OlusturmaUtc, TeslimUtc) / 1440.0 AS TeslimGunu,
        CASE
            WHEN TahminiTeslim < COALESCE(CAST(DATEADD(HOUR, 3, TeslimUtc) AS date), @bugun) THEN 1
            ELSE 0
        END AS Gecikti
    FROM Kargolar
)
SELECT
    CikisSehri AS Cikis,
    VarisSehri AS Varis,
    COUNT(*) AS Adet,
    COUNT(TeslimUtc) AS Teslim,
    CAST(AVG(TeslimGunu) AS float) AS OrtalamaGun,
    SUM(Gecikti) AS Geciken
FROM Kargo
GROUP BY CikisSehri, VarisSehri
ORDER BY 1.0 * SUM(Gecikti) / COUNT(*) DESC, COUNT(*) DESC, CikisSehri, VarisSehri;
