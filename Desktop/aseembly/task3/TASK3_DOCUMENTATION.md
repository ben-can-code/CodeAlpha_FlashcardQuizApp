# Task 3: Mini ALU Simulator — Full Documentation
## BIT 4220 Assembly Programming

---

## PRACTICAL TASK 1 — Reading Two Numbers from Keyboard

### Code Section

The input reading code is located at lines 60-101 in `alu.asm`.

### How It Works

The program uses Linux system call number 3 (`sys_read`) to read keyboard input directly into memory buffers.

**Step 1 — Display prompt:**
```nasm
mov eax, 4          ; sys_write
mov ebx, 1          ; stdout
mov ecx, msg1       ; address of "Enter first digit: "
mov edx, len1       ; length of string
int 0x80            ; kernel call - prints the prompt
```

**Step 2 — Read input:**
```nasm
mov eax, 3          ; sys_read
mov ebx, 0          ; stdin (keyboard)
mov ecx, num1       ; buffer where input will be stored
mov edx, 2          ; read 2 bytes: the digit and newline
int 0x80            ; kernel waits for user to type and press Enter
```

**Step 3 — Convert ASCII to integer:**

When the user types `5` and presses Enter, the keyboard sends the ASCII character `'5'` which is stored as the byte `0x35` (decimal 53). To get the actual number 5, subtract the ASCII value of `'0'` (which is `0x30` = decimal 48):

```nasm
mov al, [num1]      ; load the typed character: '5' = 0x35
sub al, '0'         ; subtract 0x30 → al now holds integer 5
```

The same process repeats for the second number into register `bl`.

### Expected Output

```
Enter first digit (0-9): 7
Enter second digit (0-9): 3
```

**[Screenshot: terminal showing the input prompts and user typing two numbers]**

---

## PRACTICAL TASK 2 — Menu-Driven Operations

### Menu Structure

After reading the two numbers, the program displays an operation menu and routes execution based on user choice.

```
=== ALU Menu ===
1. Add
2. Subtract
3. Multiply
4. Divide
5. AND
6. OR
7. XOR
8. Exit
Choice:
```

### Dispatch Logic

The program uses a series of `cmp` (compare) and `je` (jump if equal) instructions:

```nasm
cmp byte [choice], '1'    ; is the choice '1'?
je  addition              ; yes - jump to addition code

cmp byte [choice], '2'    ; is the choice '2'?
je  subtraction           ; yes - jump to subtraction code

; ... and so on for all 7 operations
```

If no match is found, control falls through to `invalid_choice`.

---

### Operation 1 — Addition

**Instruction:** `add al, bl`

**What it does:** `al = al + bl`

**Example:**  
Input: A = 5, B = 3  
Result: 5 + 3 = 8

**Flags affected:**
- CF — set if result exceeds 8 bits (unsigned overflow)
- OF — set if result crosses signed boundary
- ZF — set if result = 0
- SF — set if result is negative

**Expected output:**
```
Result: 8
```

**[Screenshot: terminal showing addition result]**

---

### Operation 2 — Subtraction

**Instruction:** `sub al, bl`

**What it does:** `al = al - bl`

**Example:**  
Input: A = 7, B = 4  
Result: 7 - 4 = 3

Input: A = 3, B = 5  
Result: 3 - 5 = -2 (displayed as 254 in unsigned 8-bit, or sets SF)

**Flags affected:**
- CF — set if borrow is needed (A < B)
- SF — set if result is negative
- ZF — set if A = B (result = 0)

**Expected output:**
```
Result: 3
```

---

### Operation 3 — Multiplication

**Instruction:** `mul bl`

**What it does:** `ax = al × bl` (result goes into 16-bit register ax)

**Example:**  
Input: A = 6, B = 7  
Result: 6 × 7 = 42

**Flags affected:**
- CF and OF — both set if result does not fit in al alone (> 255)

**Expected output:**
```
[WARNING] Overflow: result exceeds single digit display.
Result: 42
```

**[Screenshot: multiplication overflow warning]**

---

### Operation 4 — Division

**Instruction:** `div bl`

**What it does:** `al = ax ÷ bl` (quotient in al, remainder in ah)

**Example:**  
Input: A = 9, B = 2  
Result: 9 ÷ 2 = 4 (remainder 1 is discarded)

**Divide-by-zero check:**  
Before executing `div`, the program checks if `bl = 0`. If true, it jumps to `div_zero_error` instead of dividing (which would crash the program with a CPU exception).

**Expected output:**
```
Result: 4
```

---

### Operation 5 — Bitwise AND

**Instruction:** `and al, bl`

**What it does:** Each bit of the result is 1 only where BOTH operands have a 1.

**Example:**  
Input: A = 6 (`0110` binary), B = 3 (`0011` binary)  
Result: `0110 AND 0011 = 0010` = 2

**Use case in billing device:** Check if a specific status bit is set in a device register without disturbing other bits.

**Expected output:**
```
Result: 2
```

---

### Operation 6 — Bitwise OR

**Instruction:** `or al, bl`

**What it does:** Each bit is 1 where EITHER operand has a 1.

**Example:**  
Input: A = 6 (`0110`), B = 3 (`0011`)  
Result: `0110 OR 0011 = 0111` = 7

**Use case:** Set a feature flag without changing other flags.

**Expected output:**
```
Result: 7
```

---

### Operation 7 — Bitwise XOR

**Instruction:** `xor al, bl`

**What it does:** Each bit is 1 only where the two operands DIFFER.

**Key property:** XOR of any value with itself always equals zero (sets ZF).

**Example:**  
Input: A = 5 (`0101`), B = 3 (`0011`)  
Result: `0101 XOR 0011 = 0110` = 6

Input: A = 5, B = 5  
Result: `0101 XOR 0101 = 0000` = 0 (ZF set)

**Use case:** Toggle bits, compute checksum, detect changed bits.

**Expected output:**
```
Result: 6
```

---

## PRACTICAL TASK 3 — Flag Analysis with GDB

### GDB Commands

Do not modify the assembly program. Instead, use GDB to inspect the CPU flags after each operation.

**Step 1 — Compile and run under GDB:**
```bash
cd /mnt/c/Users/pc/Desktop/aseembly/task3
nasm -f elf32 alu.asm -o alu.o
ld -m elf_i386 alu.o -o alu
gdb ./alu
```

**Step 2 — Set a breakpoint at the display label:**
```
(gdb) break display
(gdb) run
```

**Step 3 — Interact with the program:**
- Choose an operation (e.g., type `1` for addition)
- Enter two numbers when prompted
- GDB will pause at the `display` label after the operation completes

**Step 4 — Inspect registers and flags:**
```
(gdb) info registers eax ebx eflags
(gdb) print $eflags
(gdb) continue
```

**[Screenshot: GDB showing eflags register immediately after ADD operation]**

**[Screenshot: GDB showing eflags after SUB producing negative result]**

**[Screenshot: GDB showing eflags after XOR of 5 ^ 5 = 0 (ZF set)]**

**[Screenshot: GDB showing eflags after MUL with overflow (OF and CF set)]**

**[Screenshot: GDB showing eflags after AND operation]**

**[Screenshot: GDB showing eflags after DIV operation]**

---

### Flag Analysis Table — Six Test Cases

| # | Operation | A | B | Result | ZF | CF | OF | SF | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 1 | ADD 5 + 3 | 5 | 3 | 8 | 0 | 0 | 0 | 0 | Normal addition, no flags |
| 2 | SUB 3 - 5 | 3 | 5 | -2 (254 unsigned) | 0 | 1 | 0 | 1 | Borrow needed (CF), negative (SF) |
| 3 | SUB 7 - 7 | 7 | 7 | 0 | 1 | 0 | 0 | 0 | Zero result sets ZF |
| 4 | MUL 9 × 9 | 9 | 9 | 81 | 0 | 1 | 1 | 0 | Result exceeds 8-bit; CF and OF set |
| 5 | AND 6 & 3 | 6 | 3 | 2 | 0 | 0 | 0 | 0 | Bitwise AND; no special flags |
| 6 | XOR 5 ^ 5 | 5 | 5 | 0 | 1 | 0 | 0 | 0 | XOR self = 0; ZF set |

**Flag key:**
- **ZF** (Zero Flag) — set when result = 0
- **CF** (Carry Flag) — set when unsigned operation produces carry or borrow
- **OF** (Overflow Flag) — set when signed result exceeds range
- **SF** (Sign Flag) — set when result is negative (MSB = 1)

---

## PRACTICAL TASK 4 — Validation and Error Handling

### Validation 1 — Invalid Menu Choices

**Code location:** Lines 121-124 in `alu.asm`

```nasm
cmp byte [choice], '1'    ; is choice less than '1'?
jl  invalid_choice        ; yes - reject it
cmp byte [choice], '7'    ; is choice greater than '7'?
jg  invalid_choice        ; yes - reject it
```

If the user types anything outside `1-8`, control jumps to `invalid_choice` which prints an error and returns to the menu.

**Sample output:**
```
Choice: 9

[ERROR] Invalid choice! Enter 1-8.

=== ALU Menu ===
...
```

**[Screenshot: terminal showing invalid choice error]**

---

### Validation 2 — Division by Zero

**Code location:** Lines 185-187 in `alu.asm`

```nasm
division:
    cmp bl, 0             ; is the divisor zero?
    je  div_zero_error    ; yes - jump to error handler, do NOT divide
    xor ah, ah
    div bl                ; safe to divide
```

The `cmp` instruction checks the divisor before executing `div`. If it is zero, the program skips the division and prints an error instead of crashing.

**Sample output:**
```
Enter first digit (0-9): 5
Enter second digit (0-9): 0
Choice: 4

[ERROR] Division by zero is not allowed!

=== ALU Menu ===
...
```

**[Screenshot: terminal showing divide-by-zero error]**

---

### Validation 3 — Overflow Detection

**Code location:** Lines 156-158 (addition) and Lines 177-179 (multiplication)

```nasm
addition:
    add al, bl
    jno display           ; jump if no overflow
    jmp show_overflow     ; overflow occurred - warn user

show_overflow:
    mov eax, 4
    mov ebx, 1
    mov ecx, overflow     ; print warning message
    mov edx, overflowLen
    int 0x80
    jmp display           ; still show the result
```

The `jno` (jump if no overflow) instruction checks the OF flag immediately after addition. If OF is set, the program prints a warning before showing the result.

For multiplication, the program checks if the result exceeds 9 (single digit display limit):

```nasm
multiplication:
    mul bl
    cmp ax, 9             ; result > 9?
    jg  show_overflow     ; yes - warn user
```

**Sample output:**
```
Enter first digit (0-9): 9
Enter second digit (0-9): 9
Choice: 3

[WARNING] Overflow: result exceeds single digit display.
Result: 81
```

**[Screenshot: terminal showing overflow warning for 9 × 9]**

---

## Why Overflow Matters in Real Systems

In a prepaid billing meter with an 8-bit register (max 255), if a customer has consumed 200 units and uses 100 more:

```
200 + 100 = 300
300 mod 256 = 44   ← the 8-bit register wraps around
```

The meter now shows 44 units instead of 300 — a massive billing error. Without checking the CF or OF flag after the addition, the corrupted value silently propagates through all subsequent calculations.

Real documented cases:
- **Boeing 787 (2015):** 32-bit power counter overflow after 248 days risked total electrical failure — FAA issued airworthiness advisory
- **TCP sequence numbers:** Older implementations vulnerable to wrap-around session hijacking
- **Pac-Man level 256:** 8-bit level counter overflow corrupted screen layout (kill screen)

The fix is to check flags immediately after arithmetic operations and handle errors before using the result.

---

*Task 3 Documentation — BIT 4220 Assembly Programming, 2026*
