package uz.sayr.app;

public final class MapPointTest {
    public static void main(String[] args) {
        MapPoint point = MapPoint.parse("41.4847", "69.9369");
        if (!"geo:41.4847,69.9369?q=41.4847,69.9369".equals(point.geo()))
            throw new AssertionError(point.geo());
        if (!point.web().endsWith("destination=41.4847,69.9369"))
            throw new AssertionError(point.web());
        if (MapPoint.parse("-33.865143", "151.2099") == null)
            throw new AssertionError("Negative coordinates rejected");
        String[][] invalid = {
            {null, "3"}, {"", "3"}, {"0", "0"}, {"-91", "2"},
            {"0", "181"}, {"1", "NaN"}, {"1?x=2", "3"}, {"1", "2&x=3"}
        };
        for (String[] pair : invalid) {
            if (MapPoint.parse(pair[0], pair[1]) != null)
                throw new AssertionError("Invalid point accepted");
        }
        System.out.println("Android coordinate tests passed");
    }
}
