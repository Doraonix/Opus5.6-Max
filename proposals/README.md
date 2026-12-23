# 三个选题小样

每个 HTML 都是单文件，双击即可运行，不联网。

| 文件 | 内容 | 操作 |
| --- | --- | --- |
| `1-film.html` | 膜：铁丝框上的肥皂膜，形状由极小曲面求解得到 | 点一片戳破，拖动旋转 |
| `2-yarn.html` | 一根线：整块织物是一根染色毛线，宽度对了才出现画 | 左右拖动改变宽度 |
| `3-stone.html` | 石中马：静止的石头，太阳移动时影子奔跑 | 左右拖动移动太阳，拖石头绕看 |

`src/` 是石中马的离线求解器：`horse.js` 生成每一帧剪影，`solve2.js` 求出体数据，`build_stone.js` 把体数据写进页面。

```
cd proposals/src
node solve2.js vol.bin '{"N":208,"NZ":120,"K":60,"rb":1.2,"near":1.0,"far":1.2,"th2":62,"cyc":0.8,"ph0":0.1,"tol":0.05}'
node build_stone.js vol.bin stone_final_src.html out.html
```
