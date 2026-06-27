import java.util.*;

public class hybridalgorithm {

    static class Node {
        int id;
        int x, y;

        Node(int id, int x, int y) {
            this.id = id;
            this.x = x;
            this.y = y;
        }
    }

    static double heuristic(Node a, Node b) {
        return Math.hypot(a.x - b.x, a.y - b.y);
    }

    static double aStar(Node start, Node goal) {
        return heuristic(start, goal);
    }

    static double[][] buildCostMatrix(List<Node> nodes, int tspCities) {

        if (nodes.size() != tspCities) {
            throw new RuntimeException("COMPATABLE ERROR");
        }

        int n = nodes.size();
        double[][] cost = new double[n][n];

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (i == j)
                    cost[i][j] = 0;
                else
                    cost[i][j] = aStar(nodes.get(i), nodes.get(j));
            }
        }
        return cost;
    }

    static void solveTSP(double[][] cost) {

        int n = cost.length;
        boolean[] visited = new boolean[n];
        int current = 0;
        visited[current] = true;

        System.out.print("Optimized Path: " + current);

        for (int step = 1; step < n; step++) {
            int next = -1;
            double min = Double.MAX_VALUE;

            for (int i = 0; i < n; i++) {
                if (!visited[i] && cost[current][i] < min) {
                    min = cost[current][i];
                    next = i;
                }
            }

            visited[next] = true;
            System.out.print(" -> " + next);
            current = next;
        }
    }

    public static void main(String[] args) {

        List<Node> destinations = new ArrayList<>();
        destinations.add(new Node(0, 0, 0));
        destinations.add(new Node(1, 2, 3));
        destinations.add(new Node(2, 5, 1));

        int tspCities = 4;

        try {
            double[][] costMatrix = buildCostMatrix(destinations, tspCities);
            solveTSP(costMatrix);
        } catch (Exception e) {
            System.out.println("COMPATABLE ERROR");
        }
    }
}