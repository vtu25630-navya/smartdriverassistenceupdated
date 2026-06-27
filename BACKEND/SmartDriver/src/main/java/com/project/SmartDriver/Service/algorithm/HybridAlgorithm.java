package com.project.SmartDriver.Service.algorithm;

import java.util.*;

public class HybridAlgorithm {

    static class Node {
        String name;
        int gCost;
        int hCost;
        Node parent;

        Node(String name) {
            this.name = name;
        }

        int fCost() {
            return gCost + hCost;
        }
    }

    // ---------------- A* Algorithm ----------------

    public List<String> aStar(Map<String, Map<String, Integer>> graph,
                              Map<String, Integer> heuristic,
                              String start,
                              String goal) {

        PriorityQueue<Node> open = new PriorityQueue<>(Comparator.comparingInt(Node::fCost));
        Map<String, Node> nodes = new HashMap<>();

        Node startNode = new Node(start);
        startNode.gCost = 0;
        startNode.hCost = heuristic.getOrDefault(start, 0);

        open.add(startNode);
        nodes.put(start, startNode);

        while (!open.isEmpty()) {

            Node current = open.poll();

            if (current.name.equals(goal)) {
                return buildPath(current);
            }

            Map<String, Integer> neighbors = graph.get(current.name);

            for (String neighbor : neighbors.keySet()) {

                int cost = current.gCost + neighbors.get(neighbor);

                Node neighborNode = nodes.getOrDefault(neighbor, new Node(neighbor));
                nodes.put(neighbor, neighborNode);

                if (neighborNode.gCost == 0 || cost < neighborNode.gCost) {

                    neighborNode.gCost = cost;
                    neighborNode.hCost = heuristic.getOrDefault(neighbor, 0);
                    neighborNode.parent = current;

                    open.add(neighborNode);
                }
            }
        }

        return new ArrayList<>();
    }

    private List<String> buildPath(Node node) {

        List<String> path = new ArrayList<>();

        while (node != null) {
            path.add(node.name);
            node = node.parent;
        }

        Collections.reverse(path);
        return path;
    }

    // ---------------- TSP Algorithm ----------------

    public List<String> tsp(Map<String, Map<String, Integer>> graph, String start) {

        List<String> cities = new ArrayList<>(graph.keySet());
        cities.remove(start);

        List<String> bestRoute = new ArrayList<>();
        int minCost = Integer.MAX_VALUE;

        List<List<String>> permutations = new ArrayList<>();
        permute(cities, 0, permutations);

        for (List<String> route : permutations) {

            int cost = 0;
            String prev = start;

            for (String city : route) {
                cost += graph.get(prev).get(city);
                prev = city;
            }

            cost += graph.get(prev).get(start);

            if (cost < minCost) {
                minCost = cost;
                bestRoute = new ArrayList<>(route);
            }
        }

        List<String> finalRoute = new ArrayList<>();
        finalRoute.add(start);
        finalRoute.addAll(bestRoute);
        finalRoute.add(start);

        return finalRoute;
    }

    private void permute(List<String> arr, int index, List<List<String>> result) {

        if (index == arr.size()) {
            result.add(new ArrayList<>(arr));
            return;
        }

        for (int i = index; i < arr.size(); i++) {

            Collections.swap(arr, i, index);
            permute(arr, index + 1, result);
            Collections.swap(arr, i, index);
        }
    }

    // ---------------- Hybrid Algorithm ----------------

    public List<String> planTrip(Map<String, Map<String, Integer>> graph,
                                 Map<String, Integer> heuristic,
                                 String start) {

        List<String> tspRoute = tsp(graph, start);

        List<String> finalPath = new ArrayList<>();

        for (int i = 0; i < tspRoute.size() - 1; i++) {

            String source = tspRoute.get(i);
            String destination = tspRoute.get(i + 1);

            List<String> path = aStar(graph, heuristic, source, destination);

            if (!finalPath.isEmpty()) {
                path.remove(0);
            }

            finalPath.addAll(path);
        }

        return finalPath;
    }
}