package uz.sayr.app;

final class MapPoint {
    final String coordinates;

    private MapPoint(String lat, String lng) {
        coordinates = lat + "," + lng;
    }

    static MapPoint parse(String lat, String lng) {
        String decimal = "-?[0-9]{1,3}([.][0-9]{1,6})?";
        if (lat == null || lng == null || !lat.matches(decimal) || !lng.matches(decimal)) return null;
        double x = Math.abs(Double.parseDouble(lat));
        double y = Math.abs(Double.parseDouble(lng));
        if (x > 90 || y > 180 || (x < 0.0001 && y < 0.0001)) return null;
        return new MapPoint(lat, lng);
    }

    String geo() { return "geo:" + coordinates + "?q=" + coordinates; }
    String web() { return "https://www.google.com/maps/dir/?api=1&destination=" + coordinates; }
}
