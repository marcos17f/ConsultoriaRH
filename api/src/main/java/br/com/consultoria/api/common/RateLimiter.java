package br.com.consultoria.api.common;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import java.time.Duration;
import java.time.Instant;
import java.util.Iterator;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

/** Rate limiter em memória com limite rígido de chaves e expiração para evitar OOM DoS. */
@Component
public class RateLimiter {
    static final int MAX_ENTRIES = 10_000;
    private static final int CLEANUP_EVERY = 256;

    private static final class Entry {
        final Bucket bucket;
        volatile Instant expiresAt;

        Entry(Bucket bucket, Instant expiresAt) {
            this.bucket = bucket;
            this.expiresAt = expiresAt;
        }
    }

    private final ConcurrentMap<String, Entry> buckets = new ConcurrentHashMap<>();
    private final AtomicInteger ops = new AtomicInteger();

    public boolean tryConsume(String key, int capacity, Duration window) {
        Instant now = Instant.now();
        if ((ops.incrementAndGet() & (CLEANUP_EVERY - 1)) == 0 || buckets.size() >= MAX_ENTRIES) {
            evictExpired(now);
        }
        Entry entry = buckets.get(key);
        if (entry == null) {
            if (buckets.size() >= MAX_ENTRIES) {
                evictOldest();
            }
            Bucket b = Bucket.builder()
                    .addLimit(Bandwidth.builder().capacity(capacity).refillIntervally(capacity, window).build())
                    .build();
            Entry created = new Entry(b, now.plus(window));
            Entry existing = buckets.putIfAbsent(key, created);
            entry = existing != null ? existing : created;
        }
        entry.expiresAt = now.plus(window);
        return entry.bucket.tryConsume(1);
    }

    public int size() {
        return buckets.size();
    }

    private void evictExpired(Instant now) {
        buckets.entrySet().removeIf(e -> e.getValue().expiresAt.isBefore(now));
    }

    private void evictOldest() {
        int toRemove = Math.max(1, MAX_ENTRIES / 10);
        Iterator<Map.Entry<String, Entry>> it = buckets.entrySet().iterator();
        while (it.hasNext() && toRemove-- > 0) {
            it.next();
            it.remove();
        }
    }
}
