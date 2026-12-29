module.exports = grammar({
  name: "lovec",

  extras: $ => [
    /[ \t\r]/,
    $.comment,
  ],

  word: $ => $.identifier,

  rules: {
    source_file: $ => repeat(choice(
      $._statement,
      $._newline
    )),

    _newline: $ => /\n+/,

    comment: $ => token(choice(
      seq("#", /[^\n]*/),
      seq("//", /[^\n]*/)
    )),

    identifier: $ => /[A-Za-z_][A-Za-z0-9_]*/,

    type: $ => choice(
      $.type_identifier,
      seq("<", $.type, ">")
    ),

    type_identifier: $ => $.identifier,

    function_definition: $ => seq(
      "love_fn",
      field("name", $.identifier),
      "(",
      optional(commaSep($.parameter)),
      ")",
      "->",
      field("return_type", $.type),
      $._newline,
      repeat(choice($._statement, $._newline)),
      "end",
      optional($._newline)
    ),

    parameter: $ => seq(
      field("name", $.identifier),
      ":",
      field("type", $.type)
    ),

    variable_declaration: $ => seq(
      field("name", $.identifier),
      optional(seq(":", field("type", $.type))),
      ":=",
      field("value", $._expression),
      $._newline
    ),

    assignment: $ => seq(
      field("name", $.identifier),
      "=",
      field("value", $._expression),
      $._newline
    ),

    index_assignment: $ => seq(
      field("name", $.identifier),
      "[",
      $._expression,
      "]",
      "=",
      $._expression,
      $._newline
    ),

    import_statement: $ => seq(
      "love_use",
      $.identifier,
      $._newline
    ),

    output_statement: $ => seq(
      "love_say",
      $._expression,
      $._newline
    ),

    read_statement: $ => seq(
      "love_read",
      $.identifier,
      $._newline
    ),

    return_statement: $ => seq(
      "love_return",
      $._expression,
      $._newline
    ),

    break_statement: $ => seq(
      "love_break",
      $._newline
    ),

    continue_statement: $ => seq(
      "love_continue",
      $._newline
    ),

    if_statement: $ => seq(
      "?",
      $._expression,
      $._newline,
      repeat(choice($._statement, $._newline)),
      optional(seq(
        "otherwise",
        $._newline,
        repeat(choice($._statement, $._newline))
      )),
      "end",
      optional($._newline)
    ),

    while_statement: $ => seq(
      "love_while",
      $._expression,
      $._newline,
      repeat(choice($._statement, $._newline)),
      "end",
      optional($._newline)
    ),

    for_statement: $ => seq(
      "love_for",
      field("variable", $.identifier),
      "in",
      field("iterable", $._expression),
      $._newline,
      repeat(choice($._statement, $._newline)),
      "end",
      optional($._newline)
    ),

    call_statement: $ => seq(
      $.call_expression,
      $._newline
    ),

    call_expression: $ => seq(
      field("function", $.identifier),
      "(",
      optional(commaSep($._expression)),
      ")"
    ),

    _statement: $ => choice(
      $.function_definition,
      $.variable_declaration,
      $.assignment,
      $.index_assignment,
      $.import_statement,
      $.output_statement,
      $.read_statement,
      $.return_statement,
      $.break_statement,
      $.continue_statement,
      $.if_statement,
      $.while_statement,
      $.for_statement,
      $.call_statement
    ),

    _expression: $ => choice(
      $.binary_expression,
      $.unary_expression,
      $.call_expression,
      $.index_expression,
      $.identifier,
      $.integer,
      $.float,
      $.string,
      $.boolean,
      $.array,
      $.parenthesized_expression
    ),

    binary_expression: $ => choice(
      ...[
        ["||", 1],
        ["&&", 2],
        ["==", 3],
        ["!=", 3],
        ["<", 4],
        ["<=", 4],
        [">", 4],
        [">=", 4],
        ["+", 5],
        ["-", 5],
        ["*", 6],
        ["/", 6],
        ["%", 6],
      ].map(([operator, precedence]) =>
        prec.left(precedence, seq(
          $._expression,
          field("operator", operator),
          $._expression
        ))
      )
    ),

    unary_expression: $ => prec(7, seq(
      field("operator", choice("-", "!")),
      $._expression
    )),

    index_expression: $ => prec(8, seq(
      field("object", choice($.identifier, $.call_expression, $.index_expression)),
      "[",
      field("index", $._expression),
      "]"
    )),

    array: $ => seq(
      "[",
      optional(commaSep($._expression)),
      "]"
    ),

    parenthesized_expression: $ => seq(
      "(",
      $._expression,
      ")"
    ),

    integer: $ => /[0-9]+/,

    float: $ => /[0-9]+\.[0-9]+/,

    string: $ => seq(
      '"',
      repeat(choice(
        $.string_content,
        $.escape_sequence
      )),
      '"'
    ),

    string_content: $ => token.immediate(/[^"\\\n]+/),

    escape_sequence: $ => token.immediate(
      seq("\\", /[nt"\\]/)
    ),

    boolean: $ => choice("true", "false"),
  }
});

function commaSep(rule) {
  return seq(rule, repeat(seq(",", rule)));
}
