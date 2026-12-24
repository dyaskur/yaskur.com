<script lang="ts">
  import type { TechIconId } from '$lib/data/techStack';

  interface Props {
    id: TechIconId;
    size?: number;
  }

  let { id, size = 22 }: Props = $props();
</script>

<img
  src="/images/tech/{id}.svg"
  alt=""
  width={size}
  height={size}
  decoding="async"
  draggable="false"
  aria-hidden="true"
  style="display: block; width: {size}px; height: {size}px; object-fit: contain;"
/>
