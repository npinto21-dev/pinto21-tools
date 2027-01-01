# Tables of the runtime

Two files of the language, in `src/runtime`, are written by these scripts. They only run again when the source of the data
changes. They need Python 3, and here `../pinto21-lang` is the folder of the language.

| Script | Writes | Run it when |
|---|---|---|
| `gen_unicase.py` | `unicase.h`: uppercase and lowercase of every Unicode letter | there is a new version of Unicode, in a newer Python |
| `gen_hpack_huff.py` | `hpack_huff.h`: the Huffman code of HTTP/2 headers (RFC 7541) | never, unless the format of the table changes |

```sh
python3 gen_unicase.py > ../pinto21-lang/src/runtime/unicase.h
python3 gen_hpack_huff.py huffman_constants.py > ../pinto21-lang/src/runtime/hpack_huff.h
```

`huffman_constants.py` comes from the Python package [`hpack`](https://pypi.org/project/hpack/). It is read as text and never
run.
